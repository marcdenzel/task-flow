import mongoose from "mongoose";
import { task } from "../model/task.model.js";
import { Category } from "../model/category.model.js";
import { User } from "../model/user.model.js";
import { recordAuditLog } from "../utils/auditLog.js";
import { loadBoardConfig } from "../utils/boardColumns.js";

// task scope
// the admin (or anyone granted viewAllBoards) sees everything;
// supervisors and team leaders see their own department's tasks;
// everyone else sees only their own tasks.
async function taskScope(user) {
  if (user.role === "admin" || user.privileges?.viewAllBoards) {
    return {};
  }

  if (
    (user.role === "supervisor" || user.role === "team_leader") &&
    user.department &&
    user.department !== "Unassigned"
  ) {
    const departmentUserIds = await User.find({
      department: user.department,
    }).distinct("_id");

    return { owner: mongoose.trusted({ $in: departmentUserIds }) };
  }

  return { owner: user.id };
}

function canMarkFinished(user) {
  return user.role === "admin" || Boolean(user.privileges?.markTaskDone);
}

const createTask = async (req, res) => {
  try {
    const { taskTitle, taskDescription, deadline, status, category } = req.body;

    if (typeof taskTitle !== "string" || !taskTitle.trim()) {
      return res.status(400).json({ message: "Task title required" });
    }

    let categoryId = null;
    if (category !== undefined && category !== null && category !== "") {
      if (!mongoose.isValidObjectId(category)) {
        return res.status(400).json({ message: "Invalid category" });
      }
      const categoryExists = await Category.exists({ _id: category });
      if (!categoryExists) {
        return res.status(400).json({ message: "Category not found" });
      }
      categoryId = category;
    }

    if (
      taskDescription !== undefined &&
      taskDescription !== null &&
      typeof taskDescription !== "string"
    ) {
      return res.status(400).json({ message: "Invalid task description" });
    }

    if (status !== undefined && typeof status !== "string") {
      return res.status(400).json({ message: "Invalid task status" });
    }

    // Tasks can only be created in the first column.
    const board = await loadBoardConfig();
    const normalizedStatus = typeof status === "string"
      ? status.toLowerCase().trim()
      : board.firstKey;

    if (normalizedStatus !== board.firstKey) {
      return res.status(400).json({
        message: `Tasks can only be created in ${board.firstLabel}`,
      });
    }

    if (!deadline) {
      return res.status(400).json({ message: "Task deadline required" });
    }

    const taskTitleNorm = taskTitle.toLowerCase().trim();
    // Description is optional — drop it entirely when left empty.
    const taskDescriptionNorm = (taskDescription ?? "").trim() || undefined;

    const existing = await task.findOne({
      taskTitle: taskTitleNorm,
      owner: req.user.id,
    });

    if (existing) {
      return res.status(409).json({ message: "Task already exists" });
    }

    const deadlineDate = new Date(deadline);

    const oneHourFromNow = new Date(Date.now() + 60 * 60 * 1000);

    if (isNaN(deadlineDate.getTime())) {
      return res.status(400).json({
        message: "Invalid date format",
      });
    }

    if (deadlineDate < oneHourFromNow) {
      return res.status(400).json({
        message: "Deadline must be at least 1 hour from now",
      });
    }

    // startDate is stamped here, never read from req.body.
    const now = new Date();
    const newTask = await task.create({
      taskTitle: taskTitleNorm,
      ...(taskDescriptionNorm ? { taskDescription: taskDescriptionNorm } : {}),
      status: normalizedStatus,
      deadline: deadlineDate,
      category: categoryId,
      owner: req.user.id,
      startDate: now,
      checkpoints: [
        {
          status: normalizedStatus,
          changedAt: now,
          durationMs: 0,
        },
      ],
    });

    res.status(201).json({
      message: "Task created successfully",
      Task: {
        id: newTask._id,
        taskTitle: newTask.taskTitle,
        taskDescription: newTask.taskDescription,
        status: newTask.status,
        startDate: newTask.startDate,
        deadline: newTask.deadline,
        category: newTask.category,
        checkpoints: newTask.checkpoints,
      },
    });

    void recordAuditLog(req, { action: "task_created" });
  } catch (e) {
      console.log("Error: ", e);

      if (e.name === "ValidationError") {
        return res.status(400).json({ message: e.message });
      }
      res.status(500).json({ message: "Internal Server Error" });
    }
  };

const getTaskAll = async (req, res) => {
  try {
    const allTask = await task
      .find(await taskScope(req.user))
      .populate("owner", "username department role")
      .populate("category", "name")
      .sort({ createdAt: -1 });

    res.status(200).json(allTask);
  } catch (e) {
    console.error("getTaskAll failed:", e);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

const updateTask = async (req, res) => {
  try {
    const { taskTitle, taskDescription, status, deadline, category } = req.body;
    const updates = {};

    if (taskTitle !== undefined && typeof taskTitle !== "string") {
      return res.status(400).json({ message: "Invalid task title" });
    }

    if (
      taskDescription !== undefined &&
      taskDescription !== null &&
      typeof taskDescription !== "string"
    ) {
      return res.status(400).json({ message: "Invalid task description" });
    }

    if (status !== undefined && typeof status !== "string") {
      return res.status(400).json({ message: "Invalid task status" });
    }

    if (taskTitle) {
      updates.taskTitle = taskTitle.toLowerCase().trim();
    }

    if (taskDescription && taskDescription.trim()) {
      updates.taskDescription = taskDescription.trim();
    }

    if (status) {
      const board = await loadBoardConfig();
      const normalizedStatus = status.toLowerCase().trim();
      if (!board.keys.includes(normalizedStatus)) {
        return res.status(400).json({ message: "Invalid task status" });
      }
      updates.status = normalizedStatus;
    }

    if (deadline) {
      const deadlineDate = new Date(deadline);

      if (isNaN(deadlineDate.getTime())) {
        return res.status(400).json({
          message: "Invalid date format",
        });
      }

      updates.deadline = deadlineDate;
    }

    if (category !== undefined) {
      if (category === null || category === "") {
        updates.category = null;
      } else if (typeof category !== "string" || !mongoose.isValidObjectId(category)) {
        return res.status(400).json({ message: "Invalid category" });
      } else {
        const categoryExists = await Category.exists({ _id: category });
        if (!categoryExists) {
          return res.status(400).json({ message: "Category not found" });
        }
        updates.category = category;
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        message:
          "Title , Description , Status , Deadline or Category are the things that can be updated here",
      });
    }

    const existingTask = await task.findOne({
      _id: req.params.id,
      ...(await taskScope(req.user)),
    });

    if (!existingTask) {
      return res.status(404).json({
        message: "Task not found",
      });
    }

    if (
      updates.status &&
      updates.status !== existingTask.status
    ) {
      const board = await loadBoardConfig();
      if (!board.keys.includes(updates.status)) {
        return res.status(400).json({ message: "Invalid task status" });
      }
      if (
        updates.status === board.doneKey &&
        existingTask.status === board.firstKey
      ) {
        return res.status(400).json({
          message: `Task must be moved to ${board.beforeDoneLabel} before it can be marked as ${board.doneLabel}.`,
        });
      }

      if (
        updates.status === board.doneKey &&
        existingTask.status !== board.doneKey &&
        !canMarkFinished(req.user)
      ) {
        return res.status(403).json({
          message:
            "Only team leaders, supervisors, or admins can mark a task as finished",
        });
      }

      // Any real status change invalidates the previous review decision so the
      // task must be reviewed again before it counts as finished.
      const changedAt = new Date();
      const checkpoints = existingTask.checkpoints || [];
      const lastCheckpoint =
        checkpoints[checkpoints.length - 1] || null;
      const previousAt = lastCheckpoint
        ? lastCheckpoint.changedAt
        : existingTask.startDate;

      updates.checkpoints = [
        ...checkpoints,
        {
          status: updates.status,
          changedAt,
          durationMs: Math.max(
            0,
            changedAt.getTime() - new Date(previousAt).getTime(),
          ),
        },
      ];
      updates.reviewed = false;
      updates.reviewedBy = null;
      updates.reviewedAt = null;
    }

    existingTask.set(updates);
    const taskToUpdate = await existingTask.save();

    await taskToUpdate.populate("owner", "username department role");
    await taskToUpdate.populate("category", "name");

    void recordAuditLog(req, {
      action: updates.status ? `task_status_${updates.status}` : "task_updated",
    });

    return res.status(200).json({
      message: "Task updated successfully",
      taskToUpdate,
    });
  } catch (e) {
    if (e.name === "CastError") {
      return res.status(400).json({
        message: "Invalid Task format",
      });
    }
    if (e.name === "ValidationError") {
      return res.status(400).json({ message: e.message });
    }
    if (e.code === 11000) {
      return res.status(409).json({
        message: `Task already exists`,
      });
    }
    console.error("updateTask failed:", e);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

const reviewTask = async (req, res) => {
  try {
    const { decision } = req.body || {};
    const normalizedDecision = String(decision || "").toLowerCase().trim();

    if (normalizedDecision !== "approve" && normalizedDecision !== "reject") {
      return res.status(400).json({
        message: "Decision must be approve or reject",
      });
    }

    const board = await loadBoardConfig();

    const existingTask = await task.findOne({
      _id: req.params.id,
      ...(await taskScope(req.user)),
    });

    if (!existingTask) {
      return res.status(404).json({
        message: "Task not found",
      });
    }

    if (existingTask.status !== board.doneKey) {
      return res.status(400).json({
        message: `Only tasks in ${board.doneLabel} can be reviewed`,
      });
    }

    if (existingTask.reviewed) {
      return res.status(409).json({
        message: "Task has already been reviewed",
      });
    }

    const now = new Date();
    const updates = {
      reviewedBy: req.user.id,
      reviewedAt: now,
    };

    if (normalizedDecision === "approve") {
      updates.reviewed = true;
    } else {
      // Reject sends the task back to the column before Done and clears the review.
      updates.status = board.beforeDoneKey;
      updates.reviewed = false;
      const checkpoints = existingTask.checkpoints || [];
      const lastCheckpoint =
        checkpoints[checkpoints.length - 1] || null;
      const previousAt = lastCheckpoint
        ? lastCheckpoint.changedAt
        : existingTask.startDate;
      updates.checkpoints = [
        ...checkpoints,
        {
          status: board.beforeDoneKey,
          changedAt: now,
          durationMs: Math.max(
            0,
            now.getTime() - new Date(previousAt).getTime(),
          ),
        },
      ];
    }

    existingTask.set(updates);
    const taskToUpdate = await existingTask.save();

    await taskToUpdate.populate("owner", "username department role");
    await taskToUpdate.populate("category", "name");

    void recordAuditLog(req, {
      action: `task_review_${normalizedDecision}`,
    });

    return res.status(200).json({
      message: `Task ${normalizedDecision}d successfully`,
      taskToUpdate,
    });
  } catch (e) {
    if (e.name === "CastError") {
      return res.status(400).json({
        message: "Invalid Task format",
      });
    }
    console.error("reviewTask failed:", e);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

const deleteTaskByID = async (req, res) => {
  try {
    const deletedTask = await task.findOneAndDelete({
      _id: req.params.id,
      ...(await taskScope(req.user)),
    });

    if (!deletedTask) {
      return res.status(404).json({
        message: "Task not found",
      });
    }

    void recordAuditLog(req, { action: "task_deleted" });

    return res.status(200).json({
      message: "Task deleted successfully",
    });
  } catch (e) {
    if (e.name === "CastError") {
      return res.status(400).json({ message: "Invalid Task format" });
    }
    console.error("deleteTaskByID failed:", e);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

export { createTask, getTaskAll, updateTask, deleteTaskByID, reviewTask };

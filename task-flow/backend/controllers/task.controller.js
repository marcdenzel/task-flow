import { task } from "../model/task.model.js";

// ---------------------------------------------------------------------------
// POST /createTask  (authenticated)
// ---------------------------------------------------------------------------
const createTask = async (req, res) => {
  try {
    const { taskTitle, taskDescription, deadline } = req.body;

    if (!taskTitle) {
      return res.status(400).json({ message: "Task title required" });
    }
    if (!deadline) {
      return res.status(400).json({ message: "Task deadline required" });
    }

    const taskTitleNorm = taskTitle.toLowerCase().trim();
    const taskDescriptionNorm = (taskDescription ?? "").trim() || undefined;

    // Duplicate check is per-owner. Two users may legitimately have a task
    // called "fix login". A global uniqueness check would also leak other
    // users' task titles through the 409 response.
    const existing = await task.findOne({
      taskTitle: taskTitleNorm,
      createdBy: req.user.id,
    });
    if (existing) {
      return res.status(409).json({ message: "Task already exists" });
    }

    const deadlineDate = new Date(deadline);
    if (isNaN(deadlineDate.getTime())) {
      return res.status(400).json({ message: "Invalid date format" });
    }
    if (deadlineDate < new Date(Date.now() + 60 * 60 * 1000)) {
      return res
        .status(400)
        .json({ message: "Deadline must be at least 1 hour from now" });
    }

    const newTask = await task.create({
      taskTitle: taskTitleNorm,
      ...(taskDescriptionNorm ? { taskDescription: taskDescriptionNorm } : {}),
      deadline: deadlineDate,
      // Owner comes from the verified token, NEVER from req.body.
      // Accepting `createdBy` from the client lets anyone create tasks that
      // appear to belong to someone else.
      createdBy: req.user.id,
    });

    return res.status(201).json({
      message: "Task created successfully",
      Task: {
        id: newTask._id,
        taskTitle: newTask.taskTitle,
        taskDescription: newTask.taskDescription,
        status: newTask.status,
        startDate: newTask.startDate,
        deadline: newTask.deadline,
        createdBy: newTask.createdBy,
      },
    });
  } catch (error) {
    console.error("createTask failed:", error);
    if (error.name === "ValidationError") {
      return res.status(400).json({ message: error.message });
    }
    return res.status(500).json({ message: "Internal server error" });
  }
};

// ---------------------------------------------------------------------------
// GET /getTaskAll  (authenticated, scoped)
// ---------------------------------------------------------------------------
const getTaskAll = async (req, res) => {
  try {
    // RBAC at the data layer: admins see everything, everyone else sees
    // only their own rows. The scope is applied in the QUERY, not after
    // fetching — filtering in JS after `find()` still loads other users'
    // data into your process and is easy to leak by mistake.
    const scope = req.user.role === "admin" ? {} : { createdBy: req.user.id };

    const allTask = await task.find(scope).sort({ createdAt: -1 });
    return res.status(200).json(allTask);
  } catch (error) {
    console.error("getTaskAll failed:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

// ---------------------------------------------------------------------------
// PATCH /updateTask/:id  (owner or admin)
// ---------------------------------------------------------------------------
const updateTask = async (req, res) => {
  try {
    const { taskTitle, taskDescription, status, deadline } = req.body;
    const updates = {};

    if (taskTitle) updates.taskTitle = taskTitle.toLowerCase().trim();
    if (taskDescription?.trim()) updates.taskDescription = taskDescription.trim();
    if (status) updates.status = status.toLowerCase().trim();

    if (deadline) {
      const deadlineDate = new Date(deadline);
      if (isNaN(deadlineDate.getTime())) {
        return res.status(400).json({ message: "Invalid date format" });
      }
      updates.deadline = deadlineDate;
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        message:
          "Title, Description, Status or Deadline are the things that can be updated here",
      });
    }

    // Non-admins get an ownership filter baked into the query, so a task
    // belonging to someone else simply "does not exist" for them.
    const scope =
      req.user.role === "admin"
        ? { _id: req.params.id }
        : { _id: req.params.id, createdBy: req.user.id };

    const taskToUpdate = await task.findOneAndUpdate(scope, updates, {
      new: true,
      runValidators: true,
    });

    // 404 (not 403) for "not yours": a 403 would confirm the task exists and
    // let someone enumerate ids.
    if (!taskToUpdate) {
      return res.status(404).json({ message: "Task not found" });
    }

    return res.status(200).json({
      message: "Task updated successfully",
      taskToUpdate,
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({ message: "Invalid task id" });
    }
    if (error.name === "ValidationError") {
      return res.status(400).json({ message: error.message });
    }
    if (error.code === 11000) {
      return res.status(409).json({ message: "Task already exists" });
    }
    console.error("updateTask failed:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

// ---------------------------------------------------------------------------
// DELETE /deleteTaskByID/:id  (owner or admin)
// ---------------------------------------------------------------------------
const deleteTaskByID = async (req, res) => {
  try {
    const scope =
      req.user.role === "admin"
        ? { _id: req.params.id }
        : { _id: req.params.id, createdBy: req.user.id };

    const deletedTask = await task.findOneAndDelete(scope);

    if (!deletedTask) {
      return res.status(404).json({ message: "Task not found" });
    }

    return res.status(200).json({ message: "Task deleted successfully" });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({ message: "Invalid task id" });
    }
    console.error("deleteTaskByID failed:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export { createTask, getTaskAll, updateTask, deleteTaskByID };

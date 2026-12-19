import { Column } from "../model/column.model.js";
import { task } from "../model/task.model.js";
import { recordAuditLog } from "../utils/auditLog.js";
import { loadBoardConfig } from "../utils/boardColumns.js";

const MIN_LABEL = 2;
const MAX_LABEL = 30;
const MAX_KEY = 50;

function normalizeLabel(value) {
  return String(value ?? "").trim();
}

function slugify(label) {
  return label
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export const getColumns = async (req, res) => {
  try {
    const columns = await Column.find()
      .sort({ order: 1, createdAt: 1 })
      .lean();
    return res.status(200).json(columns);
  } catch (error) {
    console.error("getColumns error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const createColumn = async (req, res) => {
  try {
    const label = normalizeLabel(req.body?.label);
    if (label.length < MIN_LABEL || label.length > MAX_LABEL) {
      return res.status(400).json({
        message: `Column name must be between ${MIN_LABEL} and ${MAX_LABEL} characters`,
      });
    }

    const key = slugify(label);
    if (!key || key.length > MAX_KEY) {
      return res.status(400).json({
        message: "Column name must contain letters or numbers",
      });
    }

    const existing = await Column.findOne({ key });
    if (existing) {
      return res.status(409).json({ message: "Column already exists" });
    }

    const board = await loadBoardConfig();
    const doneColumn = board.columns.find((c) => c.kind === "done");
    const doneOrder = doneColumn ? doneColumn.order : board.columns.length;

    await Column.updateMany(
      { order: { $gte: doneOrder } },
      { $inc: { order: 1 } },
    );

    const column = await Column.create({
      key,
      label,
      order: doneOrder,
      kind: "normal",
    });

    void recordAuditLog(req, { action: "column_created" });

    return res.status(201).json({
      message: "Column created successfully",
      column,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "Column already exists" });
    }
    if (error.name === "ValidationError") {
      return res.status(400).json({ message: error.message });
    }
    console.error("createColumn error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const updateColumn = async (req, res) => {
  try {
    const label = normalizeLabel(req.body?.label);
    if (label.length < MIN_LABEL || label.length > MAX_LABEL) {
      return res.status(400).json({
        message: `Column name must be between ${MIN_LABEL} and ${MAX_LABEL} characters`,
      });
    }

    const column = await Column.findById(req.params.id);
    if (!column) {
      return res.status(404).json({ message: "Column not found" });
    }

    const newKey = slugify(label);
    if (newKey && newKey !== column.key) {
      const collision = await Column.findOne({
        key: newKey,
        _id: { $ne: column._id },
      });
      if (collision) {
        return res.status(409).json({ message: "Column already exists" });
      }
    }

    column.label = label;
    await column.save();

    void recordAuditLog(req, { action: "column_updated" });

    return res.status(200).json({
      message: "Column updated successfully",
      column,
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({ message: "Invalid column ID format" });
    }
    if (error.code === 11000) {
      return res.status(409).json({ message: "Column already exists" });
    }
    if (error.name === "ValidationError") {
      return res.status(400).json({ message: error.message });
    }
    console.error("updateColumn error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const deleteColumn = async (req, res) => {
  try {
    const column = await Column.findById(req.params.id);
    if (!column) {
      return res.status(404).json({ message: "Column not found" });
    }

    if (column.kind === "done") {
      return res
        .status(400)
        .json({ message: "The Done column cannot be deleted" });
    }

    const board = await loadBoardConfig();
    if (column.key === board.firstKey) {
      return res
        .status(400)
        .json({ message: "The first column cannot be deleted" });
    }

    const taskCount = await task.countDocuments({ status: column.key });
    if (taskCount > 0) {
      return res.status(400).json({
        message: "Move or delete tasks in this column first",
      });
    }

    await Column.deleteOne({ _id: column._id });

    void recordAuditLog(req, { action: "column_deleted" });

    return res.status(200).json({
      message: "Column deleted successfully",
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({ message: "Invalid column ID format" });
    }
    console.error("deleteColumn error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
}

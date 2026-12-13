import { Category } from "../model/category.model.js";
import { task } from "../model/task.model.js";
import { recordAuditLog } from "../utils/auditLog.js";

const MIN_NAME_LENGTH = 2;
const MAX_NAME_LENGTH = 40;

function normalizeName(value) {
  return String(value || "").trim();
}

export const getCategories = async (req, res) => {
  try {
    const categories = await Category.find()
      .collation({ locale: "en", strength: 2 })
      .sort({ name: 1 })
      .lean();

    return res.status(200).json(categories);
  } catch (error) {
    console.error("getCategories error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const createCategory = async (req, res) => {
  try {
    const name = normalizeName(req.body.name);

    if (name.length < MIN_NAME_LENGTH || name.length > MAX_NAME_LENGTH) {
      return res.status(400).json({
        message: `Category name must be between ${MIN_NAME_LENGTH} and ${MAX_NAME_LENGTH} characters`,
      });
    }

    const existing = await Category.findOne({ name }).collation({
      locale: "en",
      strength: 2,
    });

    if (existing) {
      return res.status(409).json({ message: "Category already exists" });
    }

    const category = await Category.create({
      name,
      createdBy: req.user.id,
    });

    void recordAuditLog(req, { action: "category_created" });

    return res.status(201).json({
      message: "Category created successfully",
      category,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "Category already exists" });
    }
    if (error.name === "ValidationError") {
      return res.status(400).json({ message: error.message });
    }
    console.error("createCategory error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const deleteCategory = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ message: "Category not found" });
    }

    const result = await task.updateMany(
      { category: category._id },
      { $unset: { category: "" } },
    );

    await Category.findByIdAndDelete(category._id);

    void recordAuditLog(req, { action: "category_deleted" });

    return res.status(200).json({
      message: "Category deleted successfully",
      tasksUpdated: result.modifiedCount,
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({ message: "Invalid category ID format" });
    }
    if (error.code === 11000) {
      return res.status(409).json({ message: "Category already exists" });
    }
    if (error.name === "ValidationError") {
      return res.status(400).json({ message: error.message });
    }
    console.error("deleteCategory error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

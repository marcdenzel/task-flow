import mongoose, { Schema } from "mongoose";

export const TASK_STATUSES = ["to-do", "in-progress", "done"];

const statusCheckpointSchema = new Schema(
  {
    status: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    changedAt: {
      type: Date,
      default: Date.now,
    },
    durationMs: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  { _id: false },
);

const taskSchema = new Schema(
  {
    // Ownership
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
      immutable: true,
    },

    taskTitle: {
      type: String,
      required: [true, "Title is required"],
      minLength: 5,
      maxLength: 80,
      trim: true,
      lowercase: true,
      index: true,
    },
    taskDescription: {
      type: String,
      minLength: 5,
      maxLength: 80,
      trim: true,
    },
    status: {
      type: String,
      required: true,
      index: true,
      default: "to-do",
      trim: true,
      lowercase: true,
    },
    category: {
      type: Schema.Types.ObjectId,
      ref: "Category",
      default: null,
      index: true,
    },
    // Set by the server on creation only — never taken from the client.
    startDate: {
      type: Date,
      default: Date.now,
      immutable: true,
    },
    deadline: {
      type: Date,
      required: [true, "Deadline is required"],
    },

    checkpoints: {
      type: [statusCheckpointSchema],
      default: [],
    },
    // Review workflow: finished tasks are not counted as finished until reviewed
    // by someone with the reviewTasks privilege.
    reviewed: {
      type: Boolean,
      default: false,
    },
    reviewedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    reviewedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true },
);

export const task = mongoose.model("taskSchema", taskSchema);

import mongoose, { Schema } from "mongoose";

const columnSchema = new Schema(
  {
    key: {
      type: String,
      required: [true, "Column key is required"],
      unique: true,
      trim: true,
      lowercase: true,
      maxLength: [50, "Column key must be at most 50 characters"],
      match: [
        /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
        "Invalid column key",
      ],
    },
    label: {
      type: String,
      required: [true, "Column name is required"],
      trim: true,
      minLength: [2, "Column name must be at least 2 characters"],
      maxLength: [30, "Column name must be at most 30 characters"],
    },
    order: { type: Number, required: true, default: 0, index: true },
    kind: {
      type: String,
      enum: ["normal", "done"],
      default: "normal",
    },
  },
  { timestamps: true },
);

export const Column = mongoose.model("Column", columnSchema);

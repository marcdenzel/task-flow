import mongoose, { Schema } from "mongoose";

const teamSchema = new Schema(
    {
        name: {
            type: String,
            required: [true, "Team name is required"],
            unique: true,
            trim: true,
            minLength: 2,
            maxLength: 80,
        },
        department: {
            type: String,
            required: [true, "Department is required"],
            trim: true,
            maxLength: 80,
        },
        leader: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: [true, "Team leader is required"],
        },
        isAvailable: {
            type: Boolean,
            default: true,
        },

        members: {
            type: [{ type: Schema.Types.ObjectId, ref: "User" }],
            default: [],
        },
    },
    { timestamps: true },
);

export const Team = mongoose.model("Team", teamSchema);

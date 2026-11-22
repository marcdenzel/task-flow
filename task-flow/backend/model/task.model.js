import mongoose , { Schema} from "mongoose";
const taskSchema  = new Schema({
    
    taskTitle: {
        type: String,
        required: [true, "Title is required"],
        minLength: 5,
        maxLength: 80,
        trim : true,
        lowercase:true,
        index: true
    },
    taskDescription: {
        type: String,
        minLength: 5,
        maxLength: 80,
        trim: true
    },
    status:  {
        type: String,
        enum: ["to-do" , "in-progress", "done"],
        index: true,
        default: "to-do",
        trim: true,
        lowercase: true
    },
    // Set by the server on creation only — never taken from the client.
    startDate: {
        type: Date,
        default: Date.now,
        immutable: true
    },
    deadline: {
        type: Date,
        required: [true, "Deadline is required"]
    },
    // Ownership: set from the verified token, never from req.body.
    // immutable means no update can reassign a task to another user.
    createdBy: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: [true, "Task owner is required"],
        index: true,
        immutable: true,
    },
})



export const task = mongoose.model("taskSchema" , taskSchema);


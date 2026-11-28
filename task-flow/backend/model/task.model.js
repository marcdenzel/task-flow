import mongoose , { Schema} from "mongoose";
const taskSchema  = new Schema({
    
    //Ownership

    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref : "User",
        required: true,
        index: true,
        immutable: true
    },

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

})



export const task = mongoose.model("taskSchema" , taskSchema);


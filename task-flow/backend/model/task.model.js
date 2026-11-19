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
        required: true,
        minLength: 5,
        maxLength: 80
    },
    status:  {
        type: String,
        enum: ["to-do" , "in-progress", "done"],
        index: true,
        default: "to-do",
        trim: true,
        lowercase: true
    },
    deadline: {},
    
})



export const task = mongoose.model("taskSchema" , taskSchema);


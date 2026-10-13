import mongoose , { Schema} from mongoose;

const taskSchema  = new Schema({
    
    taskTitle: {
        type: String,
        required: true,
        minLength: 5,
        maxLength: 80
    },
    taskDescription: {
        type: String,
        required: true,
        minLength: 5,
        maxLength: 80
    },
    status:  {
        type: String,
        required: true,
        minLength: 5,
        maxLength: 80
    }
})


export const task = mongoose.model("taskSchema" , taskSchema);


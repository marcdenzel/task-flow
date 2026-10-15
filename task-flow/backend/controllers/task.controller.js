import { task } from "../model/task.model.js";
import mongoose from  "mongoose";


const createTask = async(req , res ) => {
    
    try{
        
        const  { taskTitle, taskDescription , status} = req.body;

        if(!taskTitle ||  !status){
            return res.status(404).json({message:  "Task { Title , Status} required"});
        }
        
        const taskTitleNorm = taskTitle.toLowerCase().trim();
        const taskStatusNorm = status.toLowerCase();
        const existing = await task.findOne({
            $or [{taskTitle: taskTitleNorm}, {taskStatusNorm}] 
        });
    
            if(existing){
                return res.status(400).json({message: "Task already exists"})
            }

        const Task = task.create({
            taskTitle,
            taskDescription,
            status
        })

        res.status(201).json({
            message: "Task created successfully",
            Task:  { id: task._id, taskTitle: task.taskTitle, taskDescription: task.taskDescription, status: task.status}
        });
        
    }catch(e){
        console.log("Error: " , e);
        res.status(500).json({message: "Internal Server Error"});
    }
}

export { createTask }





import { task } from "../model/task.model";
import mongoose from  "mongoose";


const createTask = async(req , res ) => {
    
    try{
        
        const  { taskTitle, status} = req.body;


        if(!taskTitle , !status){
            return res.status(404).json({message:  "Task { Title , Status} required"});
        }

        const existing = await task.findOne();
        
    
    }catch(e){

    }
}







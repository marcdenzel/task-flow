import { task } from "../model/task.model.js";



const createTask = async(req , res ) => {
    
    try{
        
        const  { taskTitle, taskDescription , deadline} = req.body;

        if(!taskTitle ){
            return res.status(400).json({message:  "Task title  required"});
        }
        
        if(!deadline){
            return res.status(400).json({message:  "Task deadline  required"});
        }
        
        const taskTitleNorm = taskTitle.toLowerCase().trim();   

        const existing = await task.findOne({
            taskTitle: taskTitleNorm
        });
    
            if(existing){
                return res.status(409).json({message: "Task already exists"})
            }
            // deadline from the user
            // store it 
            const deadlineDate = new Date(deadline);

            //dates
            const today = new Date();
            const oneHourFromNow = new Date(today.getTime() + 60 * 60 * 1000);


            if(isNaN(deadlineDate.getTime())){
                return res.status(400).json({
                    message: "Invalid date format"
                })
            }
            
            if(deadlineDate < oneHourFromNow){
                return res.status(400).json({
                    message: "Deadline must be at least 1 hour from now"
                })
            }

        const newTask = await task.create({
            taskTitle,
            taskDescription,
            deadline
        })

        res.status(201).json({
            message: "Task created successfully",
            Task:  { id: newTask._id, taskTitle: newTask.taskTitleNorm, taskDescription: newTask.taskDescription, status: newTask.status,
                deadline: newTask.deadline
            }
        });
        
    }catch(e){
        console.log("Error: " , e);
        
            if(e.name === "ValidationError"){
                return res.status(400).json({message: e.message})
            }
        res.status(500).json({message: "Internal Server Error"});
    }
}
const getTaskAll = async (req ,res) => {
        try{
           
                   
            const allTask = await task.find();


            res.status(200).json(allTask);
        }catch(e){
            return res.status(500).json({
                message: `Internal Server Error ${e}`
            })
        }
}
const updateTask = async (req, res) => {
    try{
        
        const {taskTitle , taskDescription ,status, deadline} = req.body;
        const  updates= {};
        

        if(taskTitle){
            updates.taskTitle.toLowerCase().trim();
        }

        if(taskDescription){
            updates.taskDescription.toLowerCase().trim();
        }

        if(status){
            updates.status.toLowerCase().trim();
        }


        if(Object.keys(updates) === 0){
            return res.status(400).json({
                message: "Title , Description , Status are the things that can be updated here"
            })
        }
        
        const taskToUpdate  = await task.findByIdAndUpdate(
            req.params.id,
            updates,
            {new: true, runValidators: true}
        );

        
            if(!taskToUpdate){
                return res.status(400).json({
                    message: 'Task not found'
                });
            }

            return res.status(200).json({
                message: "Task updated successfully",
                taskToUpdate
            });
    }catch(e){
        if(e.name === "CastError"){
            return res.status(400).json({
                message: 'Invalid Task format'
            });   
        }
        if(e.name === "ValidationError"){
            return res.status(400).json({ message: e.message});
        }
        if(e.code === 11000){
            return res.status(400).json({
                message: `Username or email already exist`
            });
        }
        return res.status(500).json({
            message: `Internal Server Error ${e}`
        });
    }
}
 const deleteTaskByID = async (req, res) => {
    
    try{
        const deletedTask = await task.findByIdAndDelete(req.params.id);

        if(!deletedTask){
            return res.status(404).json({
                message: 'Task not found'
            });
        }

        return res.status(200).json({
            message: "Task deleted successfully"
        });
    }catch(e){
        return res.status(500).json({
            message: `Internal Server Error ${e}` 
        });
    }
    
 }
export { createTask ,getTaskAll, updateTask, deleteTaskByID}




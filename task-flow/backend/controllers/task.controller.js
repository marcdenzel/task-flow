import { task } from "../model/task.model.js";



// task scope
// the admin get all the task or see all
function taskScope(user){
    if(user.role === "admin"){
        return {}
    }
    // return the owner id or the owner task
    return {owner: user.id}
}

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
        // Description is optional — drop it entirely when left empty.
        const taskDescriptionNorm = (taskDescription ?? "").trim() || undefined;

        const existing = await task.findOne({
            taskTitle: taskTitleNorm,
            owner: req.user.id
        });

            if(existing){
                return res.status(409).json({message: "Task already exists"})
            }

            const deadlineDate = new Date(deadline);

            const oneHourFromNow = new Date(Date.now() + 60 * 60 * 1000);
            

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
        
    
        // startDate is stamped here, never read from req.body.
        const newTask = await task.create({
            taskTitle: taskTitleNorm,
            ...(taskDescriptionNorm ? { taskDescription: taskDescriptionNorm } : {}),
            deadline: deadlineDate,
            owner: req.user.id
        })

        res.status(201).json({
            message: "Task created successfully",
            Task:  { id: newTask._id, taskTitle: newTask.taskTitle, taskDescription: newTask.taskDescription, status: newTask.status,
                startDate: newTask.startDate, deadline: newTask.deadline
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
           
                   
            const allTask = await task.find(taskScope(req.user)).sort({createdAt: -1})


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
            updates.taskTitle = taskTitle.toLowerCase().trim();
        }

        if(taskDescription && taskDescription.trim()){
            updates.taskDescription = taskDescription.trim();
        }

        if(status){
            updates.status = status.toLowerCase().trim();
        }

        if(deadline){
            const deadlineDate = new Date(deadline);

            if(isNaN(deadlineDate.getTime())){
                return res.status(400).json({
                    message: "Invalid date format"
                })
            }

            updates.deadline = deadlineDate;
        }


        if(Object.keys(updates).length === 0){
            return res.status(400).json({
                message: "Title , Description , Status or Deadline are the things that can be updated here"
            })
        }
        
        const taskToUpdate  = await task.findOneAndUpdate(
            {
                _id: req.params.id,
                ...taskScope(req.user)
            },
            updates,
            {new: true, runValidators: true}
        );

        
            if(!taskToUpdate){
                return res.status(404).json({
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
            return res.status(409).json({
                message: `Task already exists`
            });
        }
        return res.status(500).json({
            message: `Internal Server Error ${e}`
        });
    }
}
 const deleteTaskByID = async (req, res) => {
    
    try{

        const deletedTask = await task.findByOneAndDelete({
            _id: req.params.id,
            ...taskScope(req.user),
        });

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




import { task } from "../model/task.model.js";



const createTask = async(req , res ) => {
    
    try{
        
        const  { taskTitle, taskDescription} = req.body;

        if(!taskTitle){
            return res.status(400).json({message:  "Task title required"});
        }
                
        const taskTitleNorm = taskTitle.toLowerCase().trim();
        
        const existing = await task.findOne({
            taskTitle: taskTitleNorm
        });
    
            if(existing){
                return res.status(409).json({message: "Task already exists"})
            }

        const newTask = await task.create({
            taskTitle,
            taskDescription,
        })

        res.status(201).json({
            message: "Task created successfully",
            Task:  { id: newTask._id, taskTitle: task.taskTitle, taskDescription: task.taskDescription, status: task.status}
        });
        
    }catch(e){
        console.log("Error: " , e);
        
            if(e.name === "ValidationError"){
                return res.status(400).json({message: e.message})
            }
        res.status(500).json({message: "Internal Server Error"});
    }
}

// const getTask = async  (req , res) => {
    
//     const { taskTitle , taskDescription, status}  = req.body;

// }
// const getTaskByID = async  (req , res) => {}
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
// const updateTask = async (req, res) => {}
// const deleteTask = async (req, res) => {}
export { createTask ,getTaskAll}




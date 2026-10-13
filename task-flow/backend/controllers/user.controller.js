import { user } from "../model/user.model.js";


const registerUser =  async (req ,res) => {
    
    try{
        const { username, password, createdAt} =  req.body;
        
        if(!username, !password , !createdAt){
            return res.status(404).json({message: "All fields are required!!"});
        }

    
    }catch(error){
        console.log("Error" , error);    
    }
};
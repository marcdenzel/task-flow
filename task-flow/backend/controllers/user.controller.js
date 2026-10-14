import { User } from "../model/user.model.js";
import  mongoose from "mongoose";

const registerUser =  async (req ,res) => {
    
    try{
        const { username, password, email ,createdAt} =  req.body;
        
        if(!username, !password , !email){
            return res.status(404).json({message: "All fields are required!!"});
        }

        // check if existing
        const existing = await user.findOne({email: email.toLowerCase()});

            if(existing){
                return res.status(400).json({message: "User already exist"});
            }

        const user = User.create({
            username,
            email: email.toLowerCase(),
            password,
            isLogin: false,
            createdAt
        });
        

        //http response
        res.status(201).json({
            message: "Account created successfully",
            user: { id: User._id, email: User.email, username: User.username}
        })

    }catch(error){
        console.log("Error" , error);
        res.status(500).json({message: `Internal server error ${error}` });    
    }
};

export { registerUser };
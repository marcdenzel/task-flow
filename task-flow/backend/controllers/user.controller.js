import { task } from "../model/task.model.js";
import { User } from "../model/user.model.js";
import  mongoose from "mongoose";

const registerUser =  async (req ,res) => {
    
    try{
        const { username, password, email} =  req.body;
        
        if(!username || !password || !email){
            return res.status(400).json({message: "All fields are required!!"});
        }


        const emailNorm = email.toLowerCase().trim();
        const usernameNorm = username.toLowerCase().trim();



        // check if existing
        const existing = await User.findOne({ $or: [{email: emailNorm}, {username: usernameNorm}]});

            if(existing){
                return res.status(409).json({message: "User already exist"});
            }

        const user = await User.create({
            username: usernameNorm,
            email: emailNorm,
            password,
        });
        
        //user created
        res.status(201).json({
            message: "Account created successfully",
            user: { id: user._id, email: user.email, username: user.username}
        })

    }catch(error){
        console.log("Error" , error);
        if(error.name==="ValidationError") {
            return res.status(400).json({message: error.message});
        }

        if(error.code===11000){
            return res.status(409).json({
                message: "User already exist"
            })
        }
        res.status(500).json({message: `Internal server error ${error}` });    
    }
};

// log in
const loginUser = async(req , res) => {
    
    try{
        const { username ,  email, password}  = req.body;

        if(!username || !email || !password){
            return res.status(400).json({message:"Invalid Credentials"});
        }
        
        const usernameNorm = username.toLowerCase().trim();
        const emailNorm = email.toLowerCase().trim();

        const user = await User.findOne({
            $or: [{email: emailNorm}, {username: usernameNorm}]
        }).select("+password");
            // check if the user exist
            if(!user){
                return res.status(400).json({
                    message: "User not found"
                })
            }

        // check the bcrypt
        const isMatch  = await user.comparePassword(password);

            if(!isMatch){
                return res.status(400).json({
                    message: "Invalid password"
                })
            }
        // password is correct
        res.status(200).json({
            message: "Login successfully",
            user: {
                id: user._id,
                username: user.username,
                email: user.email
            }
        });
    }catch(e){
        return res.status(500).json({
            message: `Internal Server Error ${e}`
        });
    }
} 
// get all users


const getUsersAll = async(req, res) => {
    

    try{
        const allUsers = await User.find();
        
         res.status(200).json(allUsers);

    }catch(e){
        return res.status(500).json({
            message: `Internal Server Error ${e}`
        })
    }
    
    
    
}
export { registerUser ,loginUser , getUsersAll};
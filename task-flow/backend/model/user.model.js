
import mongoose , { Schema} from "mongoose";


const userSchema  = new Schema({
    
    username: {
        type: String,
        required: [true , "Username is required"],
        unique: true,
        lowercase: true,
        trim: true,
        minLength: 4,
        maxLength: 30
    },
    password: {
        type: String,
        required: [true, "Password is required"],
        minLength: 8, 
        select:  false
    },
    email: {
        type: String,
        required: [true, "Email is required"],
        minLength: 4,
        unique: true,
        lowercase: true,
        match : [/^\S+@\S+\.\S+$/, "Invalid email format"],
        index: true
     }
},
    {
        timestamps: true
    }
);


export const User =  mongoose.model("User" , userSchema);
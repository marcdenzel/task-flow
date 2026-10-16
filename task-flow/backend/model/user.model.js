
import mongoose , { Schema} from "mongoose";
import bcrypt from "bcrypt"

const userSchema  = new Schema({
    
    username: {
        type: String,
        required: [true , "Username is required"],
        unique: true,
        lowercase: true,
        trim: true,
        minLength: 4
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

// before save -> hash it first
userSchema.pre(("save") , async(next) =>{
    // check if the password is modified
    if(!this.isModified("password")){
        return next();
    }
    // hash the password with 10 salt rounds 
    this.password = await bcrypt.hash(this.password , 10);
    next();
})
// userSchema.post(("save"), async(next) => {
//     if(!this.){}
// })
userSchema.methods.comparePassword = async(password) => {
    return await bcrypt.compare(password, this.password);
}

export const User =  mongoose.model("User" , userSchema);
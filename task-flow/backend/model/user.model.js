
import mongoose , { Schema} from "mongoose";


const userSchema  = new Schema({
    
    username: {
        type: String,
        required: true,
        unique: true,
        lowecase: true,
        trim: true,
        minLength: 4,
        maxLength: 30
    },
    password: {
        type: String,
        required: true,
        minLength: 8,
        maxlength:50
    },
    email: {
        type: String,
        required: true,
        minLength: 8,
        maxlength:100
    },
    createdAt: {
        timestamp: true
    }
});


export const user =  mongoose.model("userSchema" , userSchema);
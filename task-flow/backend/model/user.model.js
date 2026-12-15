
import mongoose , { Schema} from "mongoose";
import bcrypt from "bcryptjs"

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
        maxLength: 72,
        select:  false
    },
    email: {
        type: String,
        required: [true, "Email is required"],
        minLength: 4,
        maxLength: 254,
        unique: true,
        lowercase: true,
        match : [/^\S+@\S+\.\S+$/, "Invalid email format"],
        index: true
     },
    role: {
        type: String,
        enum: ["admin", "engineer", "team_leader", "supervisor"],
        default: "engineer",
        trim: true,
    },

    department: {
        type: String,
        trim: true,
        maxLength: 80,
        default: "Unassigned",
    },

    status: {
        type: String,
        enum: ["employed", "resigned"],
        default: "employed",
        trim: true,
        lowercase: true,
    },

    privileges: {
        viewAllBoards: { type: Boolean },
        viewAllTeams: { type: Boolean },
        createTeams: { type: Boolean },
        createUsers: { type: Boolean },
        markTaskDone: { type: Boolean },
        reviewTasks: { type: Boolean },
    },
},
    {
        timestamps: true
    }
);

// before save -> hash it first
userSchema.pre("save" , async function(){
    // check if the password is modified
    if(!this.isModified("password")){
        return;
    }
    // hash the password with 10 salt rounds (default)
    this.password = await bcrypt.hash(this.password , 10);
})

userSchema.methods.comparePassword = async function(password){
    
    return await bcrypt.compare(password, this.password);
}

function removeSensitiveFields(_doc, ret) {
    delete ret.password;
    delete ret.__v;
    return ret;
}

userSchema.set("toJSON", { transform: removeSensitiveFields });
userSchema.set("toObject", { transform: removeSensitiveFields });


export const User =  mongoose.model("User" , userSchema);
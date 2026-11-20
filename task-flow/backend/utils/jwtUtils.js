
import user from "../model/user.model"
import jwt from "jsonwebtoken"

export function signAccessToken(){

    const payload  = {
        userID: user._id.toString(),
        username: user.username,
        email: user.email,
        role: user.role    
    }


    return jwt.sign(payload, process.env.JWT_SUPER_DUPER_SECRET_KEY, {expiresIn: "15m"})
}


import jwt from "jsonwebtoken"


const JWT_SECRET = process.env.JWT_SUPER_DUPER_SECRET_KEY;


    if(!JWT_SECRET || JWT_SECRET.length < 32){
        throw new Error("JWT_SECRET must be set atleast 32char long")
    }

const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN ||  "15m"


// Sign a short-lived access token for a user document.

export function signAccessToken(user){
    if(!user?._id){
        throw new Error("sign access token requires a user document with id");
    }

    return jwt.sign({
        sub: user._id.toString(),
        role: user.role,
    },
    JWT_SECRET,
    {
        expiresIn: JWT_EXPIRES_IN,
        algorithm: "HS256"
    }    
)}

// verfify signature + expiry
export function verifyAccessToken(token){
    return jwt.verify(token, JWT_SECRET, {algorithms: ["HS256"]});
}
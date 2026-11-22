

import jwt from "jsonwebtoken"


const JWT_SECRET = process.env.JWT_SUPER_DUPER_SECRET_KEY;


    if(!JWT_SECRET || JWT_SECRET.length < 32){
        throw new Error("JWT_SECRET must be set atleast 32char long")
    }

export function signAccessToken(){}
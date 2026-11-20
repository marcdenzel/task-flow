import jwt from "jsonwebtoken";


export function authenticateToken(req, res, next){
    const authHeader  = req.headers["authorization"];

    const token = authHeader && authHeader.startsWith("Bearer") ? authHeader.split(" ")[1]: null;
    
        if(!token){
            return res.status(401).json({
                message: "Access Token required"
            })
        }


    try{
        const decoded = jwt.verify(token. process.env.JWT_SUPER_DUPER_SECRET_KEY);

        req.user = {
            userID: decoded.userId,
            username: decoded.username,
            email: decoded.email,
            role: decoded.role,
        };
        next();
    }catch(e){
        if(e.name === "TokenExpiredError"){
            return res.status(401).json({message:"Token expired"});
        }
        return res.status(401).json({
            message: "Invalid Token"
        })
    }
}

export function authorizeRoles(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ message: "Insufficient permissions" });
    }
    next();
  };
}
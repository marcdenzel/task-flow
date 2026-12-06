import { User } from "../model/user.model.js";
import { verifyAccessToken } from "../utils/jwtUtils.js";
import { ACCESS_TOKEN_COOKIE } from "../utils/cookieUtils.js";
import { effectivePrivileges } from "../utils/permissions.js";





export async function authenticateToken(req, res, next){
   try{

        const header = req.headers.authorization || "";

        const bearer = header.startsWith("Bearer ") ? header.slice(7).trim() : null;

        const token = req.cookies?.[ACCESS_TOKEN_COOKIE] || bearer;

        if(!token){
                return res.status(401).json({
                    message: "Authentication required"
                })
            }
        // vverify signgature + the expiry
        let payload;
        try{
            payload = verifyAccessToken(token);
        }catch(error){
            const message = error.name === "TokenExpiredError" ? "Session Expired" : "Invalid Token";
            return res.status(401).json({message})
        }

    //  Re-read the user from the DB.
    //    WHY: the `role` inside the JWT is a snapshot. If you demote an admin,
    //    their old token still says "admin" until it expires. Loading from the
        const user  = await User.findById(payload.sub).select("username email role department privileges")
        
        if(!user){
            return res.status(401).json({message: "Account no longer exists"})
        }

        // attaching the trusted identity
        req.user = {
            id: user._id.toString(),
            username: user.username,
            email: user.email,
            role: user.role,
            department: user.department || "Unassigned",
            privileges: effectivePrivileges(user),
        }
        return next();
   }catch(error){
        // DB outage is 500 the bug sometimes mask it as 401 that look like  a bad credentials
        return next(error)
   }
}

export async function optionalAuthenticateToken(req, res, next) {
  try {
    const header = req.headers.authorization || "";

    const bearer = header.startsWith("Bearer ")
      ? header.slice(7).trim()
      : null;

    const token = req.cookies?.[ACCESS_TOKEN_COOKIE] || bearer;

    if (!token) {
      req.user = null;
      return next();
    }

    let payload;
    try {
      payload = verifyAccessToken(token);
    } catch {
      req.user = null;
      return next();
    }

    const user = await User.findById(payload.sub).select(
      "username email role department privileges",
    );

    req.user = user
      ? {
          id: user._id.toString(),
          username: user.username,
          email: user.email,
          role: user.role,
          department: user.department || "Unassigned",
          privileges: effectivePrivileges(user),
        }
      : null;

    return next();
  } catch (error) {
    // DB outage is 500 the bug sometimes mask it as 401 that look like a bad credentials
    return next(error);
  }
}

export function authorizeRoles(...allowedRoles) {

  return (req, res, next) => {


    if (!req.user) {
      return res.status(401).json({
        message: "Authentication required"
      });
    }

    if(!allowedRoles.includes(req.user.role)){
        return res.status(403).json({
            message: "Insufficient permissions"
        })
    }
    next();
  };
}


export function authorizeSelfOrRoles(...allowedRoles){
    return (req, res ,next) => {
        if(!req.user){
            return res.status(401).json({message: "Authentication Required!!!"})
        }
        
        const isSelf = req.user.id ===  req.params.id;
        
            if(isSelf  || allowedRoles.includes(req.user.role)){
                return next();
            }
        
            return res.status(403).json({message: "Insufficient Permission"})
    }
}

export function authorizePrivilege(...privileges) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: "Authentication required" });
    }

    if (req.user.role === "admin") return next();

    const granted = req.user.privileges || effectivePrivileges(req.user);
    const allowed = privileges.some((privilege) => Boolean(granted[privilege]));

    if (!allowed) {
      return res.status(403).json({
        message: `Requires one of these privileges: ${privileges.join(", ")}`,
      });
    }

    return next();
  };
}
import { Router } from "express"
import rateLimit from "express-rate-limit"

import { registerUser ,  loginUser , getUsersAll ,
     getTeamLeaders,
     updateUserByID, deleteUserByID, 
     logoutUser, getCurrentUser, createUserByAdmin,
     updatePrivilegesByID} from "../controllers/user.controller.js";

import { authenticateToken , authorizeRoles, authorizeSelfOrRoles, optionalAuthenticateToken, authorizePrivilege } from "../middlewares/authMiddlewares.js"
const userRouter = Router();

// rate limiter for the login
const loginLimiter = rateLimit({
    windowMs: 60 * 1000,
    limit: 20,
    standardHeaders: true,
    message: {message: "Too many login attempts, Please try again later"} 
})

const registerLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: true,
    message: {
        message: "Too many registration attempts, please try again later",
    },
})

// for public
userRouter.route('/register').post(registerLimiter, registerUser);
userRouter.route('/login').post(loginLimiter, loginUser);

// authenticated users
userRouter.route('/logoutUser').post(authenticateToken, logoutUser)
userRouter.route('/me').get(optionalAuthenticateToken, getCurrentUser);

// admin
userRouter.route('/createUser').post(authenticateToken, authorizePrivilege("createUsers"), createUserByAdmin);
userRouter.route('/getUsersAll').get(authenticateToken , authorizePrivilege("createUsers"), getUsersAll);

userRouter.route('/getTeamLeaders').get(authenticateToken , authorizePrivilege("createTeams"), getTeamLeaders);

userRouter.route('/deleteUserByID/:id').delete(authenticateToken, authorizeRoles("admin"),deleteUserByID);

// self or admin
// without this the authenticated user could edit other credenttials

userRouter.route('/updateUserByID/:id').patch(authenticateToken, authorizeSelfOrRoles("admin"), updateUserByID);

userRouter.route('/updatePrivileges/:id').patch(authenticateToken, authorizeRoles("admin"), updatePrivilegesByID);



export default userRouter;
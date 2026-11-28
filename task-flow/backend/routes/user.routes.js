import { Router } from "express"
import rateLimit from "express-rate-limit"

import { registerUser ,  loginUser , getUsersAll ,
     updateUserByID, deleteUserByID, 
     logoutUser, getCurrentUser} from "../controllers/user.controller.js";

import { authenticateToken , authorizeRoles} from "../middlewares/authMiddlewares.js"
const userRouter = Router();


const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: true,
    legacyHeader: false,
    message: {message: "Too many login attempts, Please try again later"}
})

// for public
userRouter.route('/register').post(registerUser);
userRouter.route('/login').post(loginUser);

// authenticated users
userRouter.route('/logoutUser').post(authenticateToken, logoutUser)
userRouter.router('/me').get(authenticateToken, getCurrentUser);

// admin
userRouter.route('/getUsersAll').get(authenticateToken , authorizeRoles("admin"), getUsersAll);

userRouter.route('/deleteUserByID/:id').delete(authenticateToken, authorizeRoles("admin"),deleteUserByID);

// self or admin
// without this the authenticated user could edit other credenttials

userRouter.route('/updateUserByaID/id: ',).patch(authenticateToken, authorizeSelfOrRoles("admin"), updateUserByID);



export default userRouter;
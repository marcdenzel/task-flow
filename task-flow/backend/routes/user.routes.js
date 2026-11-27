import { Router } from "express"
import rateLimit from "express-rate-limit"

import { registerUser ,  loginUser , getUsersAll , updateUserByID, deleteUserByID, logoutUser, getCurrentUser} from "../controllers/user.controller.js";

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

// protected routes
userRouter.route('/getUsersAll').get(authenticateToken ,getUsersAll);
userRouter.route('/updateUserByID/:id').patch(authenticateToken, updateUserByID);

// authenticated users
userRouter.route('/logoutUser' , authenticateToken, logoutUser)

userRouter.route('/deleteUserByID/:id').delete(authenticateToken, authorizeRoles("admin"),deleteUserByID);





export default userRouter;
import { Router } from "express"
import { registerUser ,  loginUser , getUsersAll , updateUserByID, deleteUserByID} from "../controllers/user.controller.js";

import { authenticateToken , authorizeRoles} from "../middlewares/authMiddlewares.js"
const userRouter = Router();

userRouter.route('/register').post(registerUser);
userRouter.route('/login').post(loginUser);

// protected routes
userRouter.route('/getUsersAll').get(authenticateToken ,getUsersAll);
userRouter.route('/updateUserByID/:id').patch(authenticateToken, updateUserByID);

userRouter.route('/deleteUserByID/:id').delete(authenticateToken, authorizeRoles("admin"),deleteUserByID);

export default userRouter;
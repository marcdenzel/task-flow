import { Router } from "express"
import { registerUser ,  loginUser , getUsersAll , updateUserByID, deleteUserByID} from "../controllers/user.controller.js";


const userRouter = Router();

userRouter.route('/register').post(registerUser);
userRouter.route('/login').post(loginUser);
userRouter.route('/getUsersAll').get(getUsersAll);
userRouter.route('/updateUserByID/:id').patch(updateUserByID);
userRouter.route('/deleteUserByID/:id').delete(deleteUserByID);

export default userRouter;
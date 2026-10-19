import { Router } from "express"
import { registerUser ,  loginUser , getUsersAll} from "../controllers/user.controller.js";


const userRouter = Router();

userRouter.route('/register').post(registerUser);
userRouter.route('/login').post(loginUser);
userRouter.route('/getUsersAll').get(getUsersAll);

export default userRouter;
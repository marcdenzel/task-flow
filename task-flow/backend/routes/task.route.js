import { Router } from "express";

import { createTask , getTaskAll} from "../controllers/task.controller.js"


const taskRouter =  Router();



taskRouter.route('/createTask').post(createTask);
// taskRouter.route('/deleteTask').delete(deleteTask);
taskRouter.route('/getTaskAll').get(getTaskAll);

export default taskRouter;
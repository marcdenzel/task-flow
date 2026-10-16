import { Router } from "express";

import { createTask } from "../controllers/task.controller.js"


const taskRouter =  Router();



taskRouter.route('/createTask').post(createTask);
// taskRouter.route('/deleteTask').delete(deleteTask);

export default taskRouter;
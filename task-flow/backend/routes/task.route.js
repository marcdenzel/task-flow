import { Router } from "express";

import { createTask , getTaskAll , updateTask, deleteTaskByID} from "../controllers/task.controller.js";

const taskRouter = Router();

// create task (rate limited globally by the middleware in app.js)
taskRouter.route('/createTask').post(createTask);
// get all task
taskRouter.route('/getTaskAll').get(getTaskAll);
// update
taskRouter.route('/updateTask/:id').patch(updateTask);
// delete
taskRouter.route('/deleteTaskByID/:id').delete(deleteTaskByID);

export default taskRouter;
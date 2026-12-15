import { Router } from "express";
import rateLimit from "express-rate-limit";

import { createTask , getTaskAll , updateTask, deleteTaskByID, reviewTask} from "../controllers/task.controller.js";

// Every task route requires a valid session.
import {authenticateToken, authorizePrivilege} from "../middlewares/authMiddlewares.js";

const taskRouter = Router();

taskRouter.use(authenticateToken)

// Stricter limiter for task creation (prevent spam)
const createTaskLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 20,
  message: "You are creating tasks too quickly. Please slow down.",
});

// create task
taskRouter.route('/createTask').post(createTaskLimiter, createTask);
// get all task
taskRouter.route('/getTaskAll').get(getTaskAll);
// update
taskRouter.route('/updateTask/:id').patch(updateTask);
// review (approve / reject a finished task)
taskRouter.route('/reviewTask/:id').patch(authorizePrivilege("reviewTasks"), reviewTask);
// delete
taskRouter.route('/deleteTaskByID/:id').delete(deleteTaskByID);

export default taskRouter;
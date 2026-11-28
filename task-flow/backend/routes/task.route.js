import { Router } from "express";
import rateLimit from "express-rate-limit";

import { createTask , getTaskAll , updateTask, deleteTaskByID} from "../controllers/task.controller.js";

// Every task route requires a valid session.
import {authenticateToken } from "../middlewares/authMiddlewares.js";

const taskRouter = Router();

taskRouter.use(authenticateToken)

// Stricter limiter for task creation (prevent spam)
const createTaskLimiter = rateLimit({
  windowMs: 10 * 60 * 1000, // 10 minutes
  max: 40,                  // 20 task creations per 15 minutes per IP
  message: "You are creating tasks too quickly. Please slow down.",
});

// create task
taskRouter.route('/createTask').post(createTaskLimiter, createTask);
// get all task
taskRouter.route('/getTaskAll').get(getTaskAll);
// update
taskRouter.route('/updateTask/:id').patch(updateTask);
// delete
taskRouter.route('/deleteTaskByID/:id').delete(deleteTaskByID);

export default taskRouter;
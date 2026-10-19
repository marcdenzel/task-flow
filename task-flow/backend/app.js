

import express from "express"
import cors from "cors"


// Routes
import userRouter from "./routes/user.routes.js";
import taskRouter from "./routes/task.route.js"


const app = express();

// Middleware
app.use(cors());

// Parse to json
app.use(express.json());

// user routes
app.use("/api/users", userRouter);
app.use("/api/users/getUsersAll", userRouter)

// task routes
app.use("/api/task" , taskRouter);
app.use("api/getTaskAll" ,taskRouter)


export default app;
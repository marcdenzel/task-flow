

import express from "express"
import cors from "cors"


// Routes
import userRouter from "./routes/user.routes.js";
import taskRouter from "./routes/user.routes.js"


const app = express();

// Middleware
app.use(cors());

// Parse to json
app.use(express.json());

// Routes
app.use("/api/v1/users ", userRouter);
app.use("/api/v1/task" , taskRouter);

// app.use("/api/v1/post" , postRouter);





export default app;
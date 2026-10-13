

import express from "express"
import cors from "cors"


// Routes
import User from "./routes/user.routes.js";
import Task from "./routes/user.routes.js"


const app = express();

// Middleware
app.use(cors());
app.use(express.json())

// Parse to json
app.use(express.json());

// Routes
app.use("/api/v1/users ", userRouter);
app.use("/api/v1/post" , postRouter);





export default app;
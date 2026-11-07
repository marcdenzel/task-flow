

import express from "express";
import cors from "cors";
import rateLimit from "express-rate-limit";

// Routes
import userRouter from "./routes/user.routes.js";
import taskRouter from "./routes/task.route.js";

const app = express();

// --- Rate Limiter ---
// General limiter: 100 requests per 15 minutes per IP (applies to all routes)
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,                 // limit each IP to 100 requests per window
  message: "Too many requests, please try again later.",
  standardHeaders: true,
  legacyHeaders: false,
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(generalLimiter);

// user routes
app.use("/api/v1/users", userRouter);


// task routes
app.use("/api/v1/task" , taskRouter);

export default app;
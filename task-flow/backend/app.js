

import "./config/env.js";

import express from "express";

import cors from "cors";
import cookieParser from "cookie-parser"


import rateLimiter from "./middlewares/rateLimiter.js";
// Routes
import userRouter from "./routes/user.routes.js";
import taskRouter from "./routes/task.route.js";
import teamRouter from "./routes/team.route.js";
import auditLogRouter from "./routes/auditLog.route.js";

const app = express();

// --- CORS ---
// Origin allowlist comes from CORS_ORIGIN so dev and prod can be configured
// without a code change. Comma separated, e.g.
//   CORS_ORIGIN=http://localhost:5173,http://127.0.0.1:5173
const allowedOrigins = (process.env.CORS_ORIGIN || "http://localhost:5173,http://127.0.0.1:5173")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      // Same-origin / non-browser requests carry no Origin header — allow them.
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      // Omitting the ACAO header makes the browser block the response.
      // (CORS is not an auth layer — protect your routes with auth middleware.)
      return callback(null, false);
    },
    credentials: true,
    methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

// Behind a reverse proxy (Render/Vercel/Nginx) so rate limiting keys on the real client IP.
app.set("trust proxy", 1);



// parsers
app.use(express.json());
app.use(cookieParser())

// rate limiting
app.use(rateLimiter);

// --- CSRF hardening for cookie-based auth ---
// CORS stops cross-site READS; it does not stop a cross-site POST from being sent
// with cookies. SameSite=Lax blocks most of it, but this is cheap insurance for
// SameSite=None in production. Non-browser clients (Postman, curl) send no Origin
// and are unaffected.


app.use((req ,res , next) => {
    if(["GET" , "HEAD" , "OPTIONS"
    ].includes(req.method)) return next();
    
    const origin  = req.headers.origin;
    
      if(origin && !allowedOrigins.includes(origin)){
          return res.status(403).json({message: "Bad origin"})
      }
    next();
})

// user routes
app.use("/api/v1/users", userRouter);
// task routes
app.use("/api/v1/task" , taskRouter);
// team routes
app.use("/api/v1/team", teamRouter);
// audit log routes (admin only)
app.use("/api/v1/audit-logs", auditLogRouter);

app.use((req, res) => {
    res.status(404).json({message: "Route not found"})
})

// Cental control error handler
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);

  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ message: "Invalid JSON body" });
  }

  if (err.type === "entity.too.large") {
    return res.status(413).json({ message: "Payload too large" });
  }

  console.error("Unhandled error:", err);
  return res.status(500).json({ message: "Internal Server Error" });
});

export default app;
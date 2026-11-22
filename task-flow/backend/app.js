// MUST be first — loads process.env before any other module reads it.
import "./config/env.js";

/* global process */
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

import rateLimiter from "./middlewares/rateLimiter.js";
// Routes
import userRouter from "./routes/user.routes.js";
import taskRouter from "./routes/task.route.js";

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

// Behind a reverse proxy (Render/Vercel/Nginx) so rate limiting keys on the real client IP
// and `secure` cookies work behind TLS termination.
app.set("trust proxy", 1);

// --- Parsers ---
app.use(express.json());
app.use(cookieParser()); // MUST run before any route that reads req.cookies

// --- Optional CSRF hardening ---
// CORS protects *reading* responses; it does NOT stop a cross-site request from
// being sent with cookies. SameSite=Lax already blocks most of this, but this
// is cheap insurance for SameSite=None in production.
// Non-browser clients (Postman, curl) send no Origin and are unaffected.
app.use((req, res, next) => {
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) return next();

  const origin = req.headers.origin;
  if (origin && !allowedOrigins.includes(origin)) {
    return res.status(403).json({ message: "Bad origin" });
  }
  next();
});

// --- Rate limiting ---
app.use(rateLimiter);

// --- Routes ---
app.use("/api/v1/users", userRouter);
app.use("/api/v1/task", taskRouter);

// --- 404 ---
app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

// --- Central error handler ---
// Express identifies error handlers by the 4-argument signature.
// Never leak the error object to the client.
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  if (res.headersSent) return next(err);
  return res.status(500).json({ message: "Internal server error" });
});

export default app;

import "./config/env.js";

import express from "express";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import cors from "cors";
import cookieParser from "cookie-parser";
import helmet from "helmet";

import rateLimiter from "./middlewares/rateLimiter.js";
// Routes
import userRouter from "./routes/user.routes.js";
import taskRouter from "./routes/task.route.js";
import teamRouter from "./routes/team.route.js";
import auditLogRouter from "./routes/auditLog.route.js";
import categoryRouter from "./routes/category.route.js";
import columnRouter from "./routes/column.route.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const isProd = process.env.NODE_ENV === "production";
const clientDist = path.resolve(__dirname, "../dist");
const clientIndex = path.join(clientDist, "index.html");

const app = express();

// --- Security headers ---
// CSP is production-only: the Vite dev server injects an inline React refresh
// preamble that a strict script-src would block. MUI/Emotion inject inline
// <style> tags, so style-src needs 'unsafe-inline'.
app.use(
  helmet({
    contentSecurityPolicy: isProd
      ? {
          directives: {
            defaultSrc: ["'self'"],
            scriptSrc: ["'self'"],
            styleSrc: ["'self'", "'unsafe-inline'"],
            imgSrc: ["'self'", "data:"],
            fontSrc: ["'self'", "data:"],
            connectSrc: ["'self'"],
            objectSrc: ["'none'"],
            baseUri: ["'self'"],
            formAction: ["'self'"],
            frameAncestors: ["'none'"],
          },
        }
      : false,
    crossOriginEmbedderPolicy: false,
  }),
);

// --- CORS ---
// Origin allowlist comes from CORS_ORIGIN so dev and prod can be configured
// without a code change. Comma separated, e.g.
//   CORS_ORIGIN=http://localhost:5173,http://127.0.0.1:5173
// Same-origin requests do not need CORS headers; they are handled by the
// CSRF origin check below.
const allowedOrigins = (
  process.env.CORS_ORIGIN || "http://localhost:5173,http://127.0.0.1:5173"
)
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
app.use(express.json({ limit: "10kb" }));
app.use(cookieParser());

// Health check — must be before the API rate limiter so Render can poll it.
app.get("/api/v1/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

// Rate limiting applies to the API only. Static SPA assets must never count
// toward the 100-request budget or a single page load can exhaust it.
app.use("/api/v1", rateLimiter);

// --- CSRF hardening for cookie-based auth ---
// CORS stops cross-site READS; it does not stop a cross-site POST from being sent
// with cookies. SameSite=Lax blocks most of it, but this is cheap insurance.
// The request's own origin is always allowed, so the Render URL works with no
// extra configuration. Non-browser clients (Postman, curl) send no Origin.
app.use((req, res, next) => {
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) return next();

  const origin = req.headers.origin;
  if (!origin) return next();

  const forwardedHost = req.get("x-forwarded-host")?.split(",")[0].trim();
  const host = forwardedHost || req.get("host");
  const selfOrigin = `${req.protocol}://${host}`;

  if (origin !== selfOrigin && !allowedOrigins.includes(origin)) {
    return res.status(403).json({ message: "Bad origin" });
  }
  return next();
});

// user routes
app.use("/api/v1/users", userRouter);
// task routes
app.use("/api/v1/task", taskRouter);
// team routes
app.use("/api/v1/team", teamRouter);
// category routes
app.use("/api/v1/category", categoryRouter);
// column routes
app.use("/api/v1/column", columnRouter);
// audit log routes (admin only)
app.use("/api/v1/audit-logs", auditLogRouter);

// API 404s stay JSON.
app.use("/api/v1", (req, res) => {
  res.status(404).json({ message: "Route not found" });
});

// --- Production SPA (single Render web service) ---
if (isProd) {
  if (fs.existsSync(clientIndex)) {
    app.use(
      express.static(clientDist, {
        index: false,
        setHeaders(res, filePath) {
          if (filePath.includes(`${path.sep}assets${path.sep}`)) {
            res.setHeader(
              "Cache-Control",
              "public, max-age=31536000, immutable",
            );
          }
        },
      }),
    );

    app.use((req, res, next) => {
      if (req.method !== "GET" && req.method !== "HEAD") return next();
      if (req.path === "/api" || req.path.startsWith("/api/")) return next();
      return res.sendFile(clientIndex);
    });
  } else {
    console.warn(
      `Production build not found at ${clientIndex}. Run "npm run build" first.`,
    );
  }
}

app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

// Central control error handler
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

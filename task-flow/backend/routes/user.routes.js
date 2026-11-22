import { Router } from "express";
import rateLimit from "express-rate-limit";

import {
  registerUser,
  loginUser,
  logoutUser,
  getCurrentUser,
  getUsersAll,
  updateUserByID,
  deleteUserByID,
} from "../controllers/user.controller.js";
import {
  authenticateToken,
  authorizeRoles,
  authorizeSelfOrRoles,
} from "../middlewares/authMiddlewares.js";

const userRouter = Router();

// Stricter bucket for login: brute-force protection.
// In-memory, per-process. Fine for a single instance; use a shared store
// (Upstash/Redis) when you scale horizontally.
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many login attempts, try again later" },
});

// --- Public ---
userRouter.post("/register", registerUser);
userRouter.post("/login", loginLimiter, loginUser);

// --- Any authenticated user ---
userRouter.post("/logout", authenticateToken, logoutUser);
userRouter.get("/me", authenticateToken, getCurrentUser);

// --- Admin only ---
// Listing every user is an admin concern. Previously ANY logged-in user
// could enumerate the whole user table.
userRouter.get(
  "/getUsersAll",
  authenticateToken,
  authorizeRoles("admin"),
  getUsersAll,
);
userRouter.delete(
  "/deleteUserByID/:id",
  authenticateToken,
  authorizeRoles("admin"),
  deleteUserByID,
);

// --- Self or admin ---
// Without this, any authenticated user could edit any other user by changing
// the :id in the URL (IDOR — Insecure Direct Object Reference).
userRouter.patch(
  "/updateUserByID/:id",
  authenticateToken,
  authorizeSelfOrRoles("admin"),
  updateUserByID,
);

export default userRouter;

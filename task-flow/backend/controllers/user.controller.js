import { User } from "../model/user.model.js";
import { signAccessToken } from "../utils/jwtUtils.js";
import {
  setAccessTokenCookie,
  clearAccessTokenCookie,
} from "../utils/cookieUtils.js";

// ---------------------------------------------------------------------------
// POST /register
// ---------------------------------------------------------------------------
const registerUser = async (req, res) => {
  try {
    const { username, password, email } = req.body;

    if (!username || !password || !email) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const emailNorm = email.toLowerCase().trim();
    const usernameNorm = username.toLowerCase().trim();

    const existing = await User.findOne({
      $or: [{ email: emailNorm }, { username: usernameNorm }],
    });
    if (existing) {
      return res.status(409).json({ message: "User already exists" });
    }

    // Pass the PLAIN password. The model's pre("save") hook hashes it once.
    // Never accept `role` from req.body — that would allow self-promotion.
    const user = await User.create({
      username: usernameNorm,
      email: emailNorm,
      password,
    });

    // Registration logs the user in: sign and set the httpOnly cookie.
    const token = signAccessToken(user);
    setAccessTokenCookie(res, token);

    return res.status(201).json({
      message: "Account created successfully",
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("registerUser failed:", error);

    if (error.name === "ValidationError") {
      return res.status(400).json({ message: error.message });
    }
    if (error.code === 11000) {
      return res.status(409).json({ message: "User already exists" });
    }
    return res.status(500).json({ message: "Internal server error" });
  }
};

// ---------------------------------------------------------------------------
// POST /login
// ---------------------------------------------------------------------------
const loginUser = async (req, res) => {
  try {
    const { username, email, password } = req.body;

    if ((!username && !email) || !password) {
      return res.status(400).json({
        message: "Username/email and password are required",
      });
    }

    const identifier = (username || email).toLowerCase().trim();

    const user = await User.findOne({
      $or: [{ email: identifier }, { username: identifier }],
    }).select("+password"); // password is `select: false`, so opt in explicitly

    // Generic message for BOTH "no such user" and "wrong password".
    // Distinguishing them lets attackers enumerate registered accounts.
    const isMatch = user ? await user.comparePassword(password) : false;

    if (!user || !isMatch) {
      return res.status(401).json({ message: "Invalid username or password" });
    }

    // Sign, then put the token in an httpOnly cookie.
    // DO NOT also return the token in the JSON body — that defeats httpOnly,
    // because any XSS could read it from the response.
    const token = signAccessToken(user);
    setAccessTokenCookie(res, token);

    return res.status(200).json({
      message: "Login successful",
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("loginUser failed:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

// ---------------------------------------------------------------------------
// POST /logout
// Clearing the cookie is all a stateless-JWT logout can do. The token itself
// stays valid until it expires, so keep the TTL short. Instant revocation
// needs a `tokenVersion` on the user — a later step.
// ---------------------------------------------------------------------------
const logoutUser = (req, res) => {
  clearAccessTokenCookie(res);
  return res.status(200).json({ message: "Logged out" });
};

// ---------------------------------------------------------------------------
// GET /me
// authenticateToken already built req.user from the database.
// ---------------------------------------------------------------------------
const getCurrentUser = (req, res) => {
  return res.status(200).json({ user: req.user });
};

// ---------------------------------------------------------------------------
// GET /getUsersAll  (admin only, enforced at the route)
// ---------------------------------------------------------------------------
const getUsersAll = async (req, res) => {
  try {
    // Explicit projection: never return the password hash.
    const allUsers = await User.find().select("username email role createdAt");
    return res.status(200).json(allUsers);
  } catch (error) {
    console.error("getUsersAll failed:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

// ---------------------------------------------------------------------------
// PATCH /updateUserByID/:id  (self or admin, enforced at the route)
// ---------------------------------------------------------------------------
const updateUserByID = async (req, res) => {
  try {
    if (!req.body || Object.keys(req.body).length === 0) {
      return res.status(400).json({ message: "No data provided" });
    }

    // Mass-assignment protection: only these two fields may be updated here.
    // `role` and `password` are deliberately excluded.
    const { username, email } = req.body;
    const updateData = {};

    if (username) updateData.username = username.toLowerCase().trim();
    if (email) updateData.email = email.toLowerCase().trim();

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        message: "Only username and email can be updated here",
      });
    }

    const userToUpdate = await User.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    }).select("username email role createdAt");

    if (!userToUpdate) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.status(200).json({
      message: "User updated successfully",
      userToUpdate,
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({ message: "Invalid user ID format" });
    }
    if (error.name === "ValidationError") {
      return res.status(400).json({ message: error.message });
    }
    if (error.code === 11000) {
      return res.status(409).json({ message: "Username or email already exists" });
    }
    console.error("updateUserByID failed:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

// ---------------------------------------------------------------------------
// DELETE /deleteUserByID/:id  (admin only, enforced at the route)
// ---------------------------------------------------------------------------
const deleteUserByID = async (req, res) => {
  try {
    // Guard: an admin deleting themselves can lock the system out of admins.
    if (req.user.id === req.params.id) {
      return res.status(400).json({
        message: "You cannot delete your own account",
      });
    }

    const deleted = await User.findByIdAndDelete(req.params.id);

    if (!deleted) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.status(200).json({ message: "User successfully deleted" });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({ message: "Invalid user ID format" });
    }
    console.error("deleteUserByID failed:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export {
  registerUser,
  loginUser,
  logoutUser,
  getCurrentUser,
  getUsersAll,
  updateUserByID,
  deleteUserByID,
};

# Task Flow — JWT Authentication + RBAC Implementation Guide

> Written for **manual implementation**. Every code block is heavily commented so you
> can type it in yourself and understand *why* each line exists.
>
> Transport decision: **httpOnly cookie** (the JWT is never readable by JavaScript).
>
> Backend: Express 5 + Mongoose 9 (ESM). Frontend: React + React Router 8 + Axios.

---

## 0. How to use this guide

1. Read sections 1–3 once (mental model + current state + revert).
2. Implement **backend** steps 1–11 in order. Do not jump ahead; each step depends on the previous one.
3. Test the backend with `curl.exe` before touching the frontend (step 11).
4. Implement **frontend** steps 12–20.
5. Keep section 6 (Do's & Don'ts) open while you code.
6. At the end, walk the checklist in section 9.

If a step breaks, jump to section 8 (Troubleshooting) before changing anything else.

---

## 1. The mental model

There are two different questions. Mixing them up is the #1 source of broken auth.

| Question | Name | Where it is answered | Failure code |
|---|---|---|---|
| "Who are you?" | **Authentication (AuthN)** | `authenticateToken` middleware | `401 Unauthorized` |
| "Are you allowed to do this?" | **Authorization (AuthZ)** | `authorizeRoles` / ownership check | `403 Forbidden` |

### The request lifecycle you are building

```
Browser
  │  POST /api/v1/users/login  { username, password }
  ▼
Express
  ├─ rate limiter
  ├─ loginUser controller
  │    ├─ find user by username OR email  (+password)
  │    ├─ bcrypt.compare(plain, hash)
  │    ├─ signAccessToken(user)  -> "eyJhbGci..."
  │    └─ Set-Cookie: tf_access_token=...; HttpOnly; SameSite=Lax; Path=/
  ▼
Browser stores the cookie (JavaScript CANNOT read it)

Later: GET /api/v1/task/getTaskAll
  │  Cookie: tf_access_token=...
  ▼
Express
  ├─ cookieParser()                 -> req.cookies
  ├─ authenticateToken              -> verify signature, load user from DB, req.user
  ├─ authorizeRoles("admin")        -> role gate (only where needed)
  ├─ controller                     -> ownership check, then DB query
  ▼
JSON response
```

### Three rules that prevent 90% of the bugs

1. **The client is never trusted.** Identity comes from the verified token, then is
   re-read from the database. Never from `req.body`, `req.query`, or a header like
   `x-user-role`.
2. **The JWT is signed, not encrypted.** Anyone can base64-decode the payload.
   Never put secrets in it. The signature only proves it was not tampered with.
3. **Frontend role checks are UX only.** Hiding a button is not security. The server
   must enforce every rule again.

---

## 2. Where the project stands right now

| Area | State | What is missing |
|---|---|---|
| `backend/utils/jwtUtils.js` | stub: `signAccessToken(){}` | signing + verification |
| `backend/utils/cookieUtils.js` | **deleted in working tree** | cookie set/clear helpers |
| `backend/config/env.js` | **deleted in working tree** | deterministic `.env` loading |
| `backend/middlewares/authMiddlewares.js` | simplified, has a syntax typo | real verify + DB re-read |
| `backend/controllers/user.controller.js` | login returns the user, no token | sign + set cookie, `/me`, `/logout` |
| `backend/routes/user.routes.js` | some routes guarded | admin/self rules |
| `backend/routes/task.route.js` | **fully public** | auth + ownership |
| `backend/model/task.model.js` | no owner | `owner` field |
| `backend/app.js` | no `cookieParser`, no error handler | parser + 404 + error handler |
| `src/services/api.js` | broken `usersApi` (wrong base URL) | one clean axios client |
| `src/auth/authStatus.js` | mock `localStorage` token | replace with real context |
| `src/auth/ProtectedRoute.jsx` | not mounted anywhere | real guard |
| `src/App.jsx` | no `/login` or `/register` routes | route wiring |

> ⚠️ The working tree already contains your manual backend rollback. **Do not run
> `git checkout -- .`** — it would throw that work away.

### The specific bugs to fix along the way

- `backend/middlewares/authMiddlewares.js` has `jwt.verify(token. process.env...)`
  — a dot instead of a comma. This is a syntax/typo bug.
- `backend/server.js` calls `dotenv.config()` **after** all imports. ESM imports are
  evaluated first, so `process.env.JWT_SUPER_DUPER_SECRET_KEY` is `undefined` when
  `jwtUtils.js` runs.
- `loginUser` returns `400` for bad credentials. It must be `401`.
- `getUsersAll` and `updateUserByID` are reachable by any logged-in user (IDOR).
- `src/services/api.js` `usersApi` uses the `/api/v1/task` base URL and calls
  `api.updateUserById`, which does not exist.
- Task routes are completely public and tasks have no owner.

---

## 3. The clean-slate revert (what gets removed)

Goal: keep the Login/Register **UI**, remove all fake/mock auth logic, then rebuild
it correctly in steps 12–20.

### 3.1 Delete these files

```
src/auth/authStatus.js          # mock localStorage token helper
src/auth/ProtectedRoute.jsx     # will be rewritten in step 15
src/services/authApi.js         # will be replaced by usersApi in api.js
```

### 3.2 `src/services/api.js`

Remove the broken `usersApi` block at the bottom (the one that uses
`api.post("/register")` against the task base URL). Keep `taskApi` and the 429
interceptor. Step 12 rewrites this file cleanly.

### 3.3 `src/auth/Login.jsx`

- Remove `import { userApi } from '../services/authApi.js';`
- Remove `import { isAuthenticated } from './authStatus.js';`
- Remove the early `if (isAuthenticated()) { return <Navigate to="/" replace />; }`
- Replace the `userApi.login(...)` call inside `handleSubmit` with a TODO placeholder:

```jsx
// TODO(step 17): replace with useAuth().login() — see docs/jwt-rbac-guide.md
setLoading(false);
```

Keep everything else (validation, MUI fields, error display).

### 3.4 `src/auth/Register.jsx`

Same treatment: remove the two imports, the `isAuthenticated()` redirect, and the
`userApi.register(...)` call. Leave a TODO pointing at step 18.

### 3.5 `backend/utils/cookieUtils.js`

Leave it deleted. Step 4 recreates it with the comments you need.

### 3.6 Do **not** touch

`backend/utils/jwtUtils.js`, `backend/middlewares/authMiddlewares.js`,
`backend/controllers/user.controller.js`, `backend/routes/user.routes.js`,
`backend/app.js`, `backend/server.js`, `src/App.jsx`, `src/main.jsx`.

Those are your clean baseline. The guide builds on top of them.

---

# PART A — BACKEND

## Step 1 — Load `.env` before anything else

**Why:** `process.env` must be populated *before* `jwtUtils.js` is evaluated, because
that module reads the secret at import time. ESM evaluates imported modules depth-first
in source order, so a first-line side-effect import is the reliable pattern.

### `backend/config/env.js` (create)

```js
// Single source of truth for loading .env.
// Using an absolute path means it works whether you run:
//   npm run server          (cwd = project root)
//   node backend/server.js  (cwd = project root)
//   node backend/server.js  from inside backend/
import dotenv from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";

// __dirname does not exist in ESM, so rebuild it from import.meta.url.
const here = path.dirname(fileURLToPath(import.meta.url));

// backend/config/env.js -> ../../ = project root, where .env lives.
dotenv.config({ path: path.resolve(here, "../../.env"), quiet: true });

// Fail fast at boot. A missing secret used to make jwt.sign() produce a token
// that could never be verified, and every request failed with a confusing 401.
const REQUIRED = ["MONGODB_URI", "JWT_SUPER_DUPER_SECRET_KEY"];

for (const key of REQUIRED) {
  if (!process.env[key]) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
}

// HS256 security depends on the secret being long and random. 32 chars is the
// practical minimum. Generate one with:
//   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
if (process.env.JWT_SUPER_DUPER_SECRET_KEY.length < 32) {
  throw new Error("JWT_SUPER_DUPER_SECRET_KEY must be at least 32 characters");
}
```

### `backend/server.js` (edit)

```js
// MUST be the first import: loads .env before any other module reads process.env.
import "./config/env.js";

import app from "./app.js";
import connectDB from "./config/connectDatabase.js";
import dns from "node:dns";

dns.setServers(["8.8.8.8", "1.1.1.1"]);

const startServer = async () => {
  try {
    await connectDB();

    app.on("error", (error) => {
      console.log("Error : ", error);
      throw error;
    });

    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  } catch (error) {
    console.log("Failed to start server:", error);
    process.exit(1);
  }
};

startServer();
```

Delete `import dotenv from "dotenv"` and the `dotenv.config()` call from this file.

### `backend/config/upstash.js` (edit)

Remove the `dotenv` import and `dotenv.config()` — `env.js` now runs first.

> ✅ Checkpoint: `npm run server` should print the Mongo connection and the port,
> with no `JWT_SECRET` error.

---

## Step 2 — The user model (roles + password safety)

The model already has `role` and a `pre("save")` hash hook. Two small hardening changes
are worth making.

### `backend/model/user.model.js` (edit the schema)

```js
role: {
  type: String,
  enum: ["user", "manager", "admin"],
  default: "user",
  // Never accept this from req.body on register. The enum is a safety net,
  // not an authorization check.
  index: true,
},
```

Add a `toJSON` transform so a `User` document can never leak the hash by accident:

```js
userSchema.set("toJSON", {
  transform(_doc, ret) {
    delete ret.password;
    delete ret.__v;
    return ret;
  },
});
```

Keep `password: { select: false }`. That means every query must explicitly ask for it
with `.select("+password")` — exactly what login needs and nothing else should.

> ⚠️ Do not hash in the controller. The model hook already hashes once. Hashing twice
> makes every login fail.

---

## Step 3 — JWT utilities

**Why these details matter:**
- `sub` is the standard JWT "subject" claim. Use it for the user id.
- Pin the algorithm on **both** sign and verify. Without `algorithms` on verify, older
  `jsonwebtoken` versions accepted `alg: "none"` tokens.
- Keep the payload tiny. No email, no password, no permissions list.

### `backend/utils/jwtUtils.js` (replace the stub)

```js
import jwt from "jsonwebtoken";

// Read once at module load. Step 1 guarantees this is populated.
const JWT_SECRET = process.env.JWT_SUPER_DUPER_SECRET_KEY;

// Defensive check for tests or scripts that import this module directly.
if (!JWT_SECRET || JWT_SECRET.length < 32) {
  throw new Error("JWT_SUPER_DUPER_SECRET_KEY must be set and at least 32 characters");
}

// "15m", "1h", "7d" are all valid. Short is safer: a stolen token dies quickly.
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "15m";

/**
 * Sign a short-lived access token for a user document.
 *
 * Payload:
 *   sub  -> user id (standard claim)
 *   role -> convenience snapshot for the client UI.
 *           The server NEVER trusts this value for authorization; the middleware
 *           re-reads the role from MongoDB so demotions take effect immediately.
 *
 * @param {{ _id: unknown, role?: string }} user
 * @returns {string} signed JWT
 */
export function signAccessToken(user) {
  if (!user?._id) {
    throw new Error("signAccessToken requires a user document with _id");
  }

  return jwt.sign(
    {
      sub: user._id.toString(),
      role: user.role,
    },
    JWT_SECRET,
    {
      expiresIn: JWT_EXPIRES_IN,
      algorithm: "HS256",
    },
  );
}

/**
 * Verify signature + expiry.
 * Throws:
 *   TokenExpiredError -> token was valid but is past `exp`
 *   JsonWebTokenError -> bad signature, malformed token, wrong algorithm
 *
 * @param {string} token
 * @returns {import("jsonwebtoken").JwtPayload}
 */
export function verifyAccessToken(token) {
  return jwt.verify(token, JWT_SECRET, { algorithms: ["HS256"] });
}
```

---

## Step 4 — Cookie helpers

**Why a cookie instead of `localStorage`:** an `httpOnly` cookie cannot be read by
JavaScript, so an XSS bug cannot steal the token. `localStorage` is readable by any
script on the page.

**Why one constant:** a typo between "set" and "read" silently breaks auth. Import the
same string everywhere.

### `backend/utils/cookieUtils.js` (create)

```js
// One constant used by the setter, the clearer, and the middleware.
export const ACCESS_TOKEN_COOKIE = "tf_access_token";

const isProd = process.env.NODE_ENV === "production";

// SameSite rules:
//  - Dev: the Vite proxy makes the API same-origin (localhost:5173 -> /api),
//    so "lax" is enough.
//  - Prod with a separate API origin: the cookie is cross-site, so it MUST be
//    "none" AND secure:true, or the browser refuses to store it.
const sameSite = (
  process.env.COOKIE_SAME_SITE || (isProd ? "none" : "lax")
).toLowerCase();

// These options MUST be identical when setting and clearing the cookie.
const cookieOptions = {
  httpOnly: true,                          // JS / XSS cannot read it
  secure: isProd || sameSite === "none",   // HTTPS only when required
  sameSite,
  path: "/",                               // sent to every API path
  // No maxAge => session cookie: gone when the browser closes.
  // The JWT still expires in 15m. "Remember me" needs a refresh token,
  // which is deliberately out of scope for this step.
};

/** Attach the JWT as an httpOnly cookie. */
export function setAccessTokenCookie(res, token) {
  res.cookie(ACCESS_TOKEN_COOKIE, token, cookieOptions);
}

/** Remove it. Must use the same path/sameSite/secure or the browser keeps it. */
export function clearAccessTokenCookie(res) {
  res.clearCookie(ACCESS_TOKEN_COOKIE, cookieOptions);
}
```

> ⚠️ `secure: true` means the cookie is only stored over HTTPS. If you set
> `NODE_ENV=production` locally over `http://localhost`, login will appear to succeed
> but no cookie is stored. Use `NODE_ENV=development` locally.

---

## Step 5 — Auth middleware (the heart of it)

Two separate middlewares, always used in this order:

```js
router.get("/x", authenticateToken, authorizeRoles("admin"), handler);
```

### `backend/middlewares/authMiddlewares.js` (replace)

```js
import { User } from "../model/user.model.js";
import { verifyAccessToken } from "../utils/jwtUtils.js";
import { ACCESS_TOKEN_COOKIE } from "../utils/cookieUtils.js";

/**
 * authenticateToken — answers "WHO is calling?"
 *
 * On success: sets `req.user` to a trusted, server-derived object.
 * Downstream code must ONLY trust `req.user`.
 */
export async function authenticateToken(req, res, next) {
  try {
    // 1) Primary source: the httpOnly cookie.
    //    Bearer fallback is optional and handy for Postman/curl.
    const header = req.headers.authorization || "";
    const bearer = header.startsWith("Bearer ") ? header.slice(7).trim() : null;
    const token = req.cookies?.[ACCESS_TOKEN_COOKIE] || bearer;

    if (!token) {
      // 401 = "I cannot identify you at all".
      return res.status(401).json({ message: "Authentication required" });
    }

    // 2) Verify signature + expiry. Throws on tampering or expiry.
    let payload;
    try {
      payload = verifyAccessToken(token);
    } catch (error) {
      const message =
        error.name === "TokenExpiredError" ? "Session expired" : "Invalid token";
      return res.status(401).json({ message });
    }

    // 3) Re-read the user from the DB.
    //    WHY: the `role` inside the JWT is a snapshot. If you demote an admin,
    //    their old token still says "admin" until it expires. Loading from the
    //    DB makes role changes effective immediately and catches deleted accounts.
    const user = await User.findById(payload.sub).select("username email role");

    if (!user) {
      return res.status(401).json({ message: "Account no longer exists" });
    }

    // 4) Attach the trusted identity.
    req.user = {
      id: user._id.toString(),
      username: user.username,
      email: user.email,
      role: user.role,
    };

    return next();
  } catch (error) {
    // A DB outage is a 500, not a 401. Masking it makes outages look like
    // bad credentials and sends you debugging the wrong thing.
    return next(error);
  }
}

/**
 * authorizeRoles — answers "Is this ROLE allowed?"
 * Must run AFTER authenticateToken because it depends on req.user.
 *
 * Usage: router.get("/x", authenticateToken, authorizeRoles("admin"), handler)
 */
export function authorizeRoles(...allowedRoles) {
  return (req, res, next) => {
    // Defensive: this means the route forgot authenticateToken.
    if (!req.user) {
      return res.status(401).json({ message: "Authentication required" });
    }

    if (!allowedRoles.includes(req.user.role)) {
      // 403 = "I know who you are, but you are not allowed".
      return res.status(403).json({ message: "Insufficient permissions" });
    }

    return next();
  };
}

/**
 * authorizeSelfOrRoles — "this record is mine" OR "my role allows it".
 *
 * For routes like PATCH /users/:id, where :id must match the caller.
 * Keeping record-level rules next to the route makes the policy visible.
 */
export function authorizeSelfOrRoles(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: "Authentication required" });
    }

    const isSelf = req.user.id === req.params.id;
    if (isSelf || allowedRoles.includes(req.user.role)) {
      return next();
    }

    return res.status(403).json({ message: "Insufficient permissions" });
  };
}
```

> ❌ Don't do: `if (req.body.role === "admin")` — the client controls that.
> ❌ Don't do: `req.user = jwt.decode(token)` without `verify` — `decode` does not
> check the signature.

---

## Step 6 — User controller

### `backend/controllers/user.controller.js` (replace)

```js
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
    // NEVER accept `role` from req.body — that would allow self-promotion to admin.
    const user = await User.create({
      username: usernameNorm,
      email: emailNorm,
      password,
    });

    // Registration logs the user in: sign and set the cookie.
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
    }).select("+password"); // password is select:false, opt in explicitly

    // Generic message for BOTH "no such user" and "wrong password".
    // Distinguishing them lets attackers enumerate registered accounts.
    const isMatch = user ? await user.comparePassword(password) : false;

    if (!user || !isMatch) {
      // 401, not 400. "Credentials are wrong" is an authentication failure.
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
// A stateless-JWT logout can only clear the cookie. The token stays valid until
// it expires, so keep the TTL short. Instant revocation needs a `tokenVersion`
// field on the user — a later step.
// ---------------------------------------------------------------------------
const logoutUser = (req, res) => {
  clearAccessTokenCookie(res);
  return res.status(200).json({ message: "Logged out" });
};

// ---------------------------------------------------------------------------
// GET /me — frontend bootstrap. authenticateToken already built req.user.
// ---------------------------------------------------------------------------
const getCurrentUser = (req, res) => {
  return res.status(200).json({ user: req.user });
};

// ---------------------------------------------------------------------------
// GET /getUsersAll — admin only (enforced at the route)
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
// PATCH /updateUserByID/:id — self or admin (enforced at the route)
// ---------------------------------------------------------------------------
const updateUserByID = async (req, res) => {
  try {
    if (!req.body || Object.keys(req.body).length === 0) {
      return res.status(400).json({ message: "No data provided" });
    }

    // Mass-assignment protection: only these two fields may change here.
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
// DELETE /deleteUserByID/:id — admin only (enforced at the route)
// ---------------------------------------------------------------------------
const deleteUserByID = async (req, res) => {
  try {
    // Guard: an admin deleting themselves can lock the system out of admins.
    if (req.user.id === req.params.id) {
      return res.status(400).json({ message: "You cannot delete your own account" });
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
```

> ❌ Don't return `error.message` from a 500. It leaks internal details.
> ✅ Do log it server-side with `console.error`.

---

## Step 7 — User routes

### `backend/routes/user.routes.js` (replace)

```js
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
// In-memory, per-process. Use a shared store (Upstash/Redis) when you scale.
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 10,                // 10 attempts per IP per window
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
```

**Route order rule:** middlewares run left to right. `authenticateToken` always comes
before `authorizeRoles`, because the role check needs `req.user`.

---

## Step 8 — Wire `app.js`

Three things are missing in the current file: `cookieParser`, a 404 handler, and a
central error handler. Also add a cheap CSRF origin check for cookie-based writes.

### `backend/app.js` (replace)

```js
// MUST be first — loads process.env before any other module reads it.
import "./config/env.js";

/* global process */
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

import rateLimiter from "./middlewares/rateLimiter.js";
import userRouter from "./routes/user.routes.js";
import taskRouter from "./routes/task.route.js";

const app = express();

// --- CORS ---
// credentials:true is REQUIRED for the browser to send the httpOnly cookie.
// You cannot use origin:"*" together with credentials.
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
      return callback(null, false);
    },
    credentials: true,
    methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

// Behind a reverse proxy (Render/Vercel/Nginx) so rate limiting keys on the real
// client IP and `secure` cookies work behind TLS termination.
app.set("trust proxy", 1);

// --- Parsers ---
app.use(express.json());
app.use(cookieParser()); // MUST run before any route that reads req.cookies

// --- CSRF hardening for cookie-based auth ---
// CORS stops cross-site READS; it does not stop a cross-site POST from being sent
// with cookies. SameSite=Lax blocks most of it, but this is cheap insurance for
// SameSite=None in production. Non-browser clients (Postman, curl) send no Origin
// and are unaffected.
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
```

---

## Step 9 — Protect tasks + resource-level RBAC

Authentication says "you are logged in". RBAC says "you may touch *this* task".
For that, a task needs an owner.

### 9.1 `backend/model/task.model.js` (add `owner`)

```js
owner: {
  type: mongoose.Schema.Types.ObjectId,
  ref: "User",
  required: true,
  index: true,
  immutable: true, // set once on create; never changed by an update
},
```

### 9.2 `backend/routes/task.route.js` (protect everything)

```js
import { Router } from "express";
import {
  createTask,
  getTaskAll,
  updateTask,
  deleteTaskByID,
} from "../controllers/task.controller.js";
import { authenticateToken } from "../middlewares/authMiddlewares.js";

const taskRouter = Router();

// Every task route requires a valid session.
taskRouter.use(authenticateToken);

taskRouter.route("/createTask").post(createTask);
taskRouter.route("/getTaskAll").get(getTaskAll);
taskRouter.route("/updateTask/:id").patch(updateTask);
taskRouter.route("/deleteTaskByID/:id").delete(deleteTaskByID);

export default taskRouter;
```

### 9.3 `backend/controllers/task.controller.js` (scope every query)

Apply these changes to the existing controller — the validation logic stays the same.

```js
/**
 * Build the Mongo filter for "tasks this user may see".
 * admin   -> everything
 * others  -> only their own tasks
 *
 * Extension for later: `manager` could return { owner: { $in: teamMemberIds } }.
 */
function taskScope(user) {
  if (user.role === "admin") return {};
  return { owner: user.id };
}
```

**createTask** — stamp the owner from `req.user`, never from the body:

```js
const newTask = await task.create({
  taskTitle: taskTitleNorm,
  ...(taskDescriptionNorm ? { taskDescription: taskDescriptionNorm } : {}),
  deadline: deadlineDate,
  owner: req.user.id, // trusted: comes from the verified token -> DB lookup
});
```

**getTaskAll** — filter by scope:

```js
const allTask = await task.find(taskScope(req.user)).sort({ createdAt: -1 });
```

**updateTask** — combine the id with the scope so another user's task simply is not found:

```js
const taskToUpdate = await task.findOneAndUpdate(
  { _id: req.params.id, ...taskScope(req.user) },
  updates,
  { new: true, runValidators: true },
);

if (!taskToUpdate) {
  // 404 (not 403) so we do not reveal that someone else's task exists.
  return res.status(404).json({ message: "Task not found" });
}
```

**deleteTaskByID** — same pattern:

```js
const deletedTask = await task.findOneAndDelete({
  _id: req.params.id,
  ...taskScope(req.user),
});

if (!deletedTask) {
  return res.status(404).json({ message: "Task not found" });
}
```

> ⚠️ Existing tasks in your database have no `owner`, so they will disappear from
> non-admin lists. Either delete test tasks or backfill them:
> `db.tasks.updateMany({ owner: { $exists: false } }, { $set: { owner: ObjectId("...") } })`
>
> ⚠️ `taskTitle` is currently globally unique, so two users cannot both have
> "Fix login". The correct index is compound: `{ owner: 1, taskTitle: 1 }`.

---

## Step 10 — Create your first admin

`register` deliberately forces `role: "user"`. Promote yourself once with MongoDB
Compass or `mongosh`:

```js
// mongosh
use task_flow   // your DB name
db.users.updateOne(
  { email: "you@example.com" },
  { $set: { role: "admin" } }
)
```

Log out and back in (or just call `GET /me`) and the new role is picked up immediately,
because the middleware re-reads the role from the DB on every request.

---

## Step 11 — Test the backend before touching the frontend

Start the API (`npm run server`) and use `curl.exe` (PowerShell's `curl` is an alias for
`Invoke-WebRequest`, which will confuse you). Use Git Bash or prefix with `curl.exe`.

```bash
# 1) Register (sets the cookie)
curl.exe -i -c cookies.txt -X POST http://localhost:5000/api/v1/users/register \
  -H "Content-Type: application/json" \
  -d '{"username":"alice","email":"alice@example.com","password":"password123"}'

# 2) Log in
curl.exe -i -c cookies.txt -X POST http://localhost:5000/api/v1/users/login \
  -H "Content-Type: application/json" \
  -d '{"username":"alice","password":"password123"}'

# 3) Who am I?
curl.exe -i -b cookies.txt http://localhost:5000/api/v1/users/me

# 4) Admin-only route as a normal user -> expect 403
curl.exe -i -b cookies.txt http://localhost:5000/api/v1/users/getUsersAll

# 5) No cookie at all -> expect 401
curl.exe -i http://localhost:5000/api/v1/task/getTaskAll

# 6) Create a task -> owner is stamped from the token
curl.exe -i -b cookies.txt -X POST http://localhost:5000/api/v1/task/createTask \
  -H "Content-Type: application/json" \
  -d '{"taskTitle":"first task","deadline":"2027-01-01T10:00:00.000Z"}'

# 7) Log out -> cookie cleared
curl.exe -i -b cookies.txt -X POST http://localhost:5000/api/v1/users/logout
```

Expected results:

| Test | Status | Meaning |
|---|---|---|
| register | `201` + `Set-Cookie: ...HttpOnly` | account created and logged in |
| login | `200` + `Set-Cookie` | token issued |
| `/me` with cookie | `200` + user | token verified, DB re-read |
| `/me` without cookie | `401` | no identity |
| admin route as user | `403` | identity known, role denied |
| tampered cookie | `401` | signature check failed |

> If the login limiter trips during testing, wait 15 minutes or restart the server
> (the in-memory store resets).

---

# PART B — FRONTEND

## Step 12 — One axios client

### `src/services/api.js` (replace)

```js
import axios from "axios";
import { emitRateLimit } from "./rateLimitEvents.js";

// Relative by default: in dev the Vite proxy forwards /api to Express, so the
// browser never sees CORS. Set VITE_API_BASE_URL to a full origin in production.
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "";

const api = axios.create({
  // One base for everything; each API object adds its own prefix.
  baseURL: `${API_BASE_URL}/api/v1`,
  headers: { "Content-Type": "application/json" },
  // REQUIRED for the httpOnly cookie when the API is on a different origin.
  // Harmless with the Vite proxy (same origin).
  withCredentials: true,
});

// Endpoints where a 401 is EXPECTED and must not trigger a global logout:
//   /users/me       -> used to bootstrap "am I logged in?"
//   /users/login    -> wrong password
//   /users/register -> validation errors
const AUTH_ENDPOINTS = ["/users/login", "/users/register", "/users/me"];

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;

    // Surface rate-limit responses (429) to the global RateLimited dialog.
    if (status === 429) {
      const data = error?.response?.data || {};
      const headerRetry = error?.response?.headers?.["retry-after"];
      const retryAfter =
        Number(data.retryAfter ?? data.retry_after ?? headerRetry) || undefined;
      emitRateLimit({
        message:
          data.message ||
          data.error ||
          "Too many requests. Please try again in a moment.",
        retryAfter,
      });
    }

    // A 401 anywhere else means the session died (expired/cleared).
    // Tell AuthProvider; it clears state and ProtectedRoute redirects.
    const url = error?.config?.url || "";
    const isAuthEndpoint = AUTH_ENDPOINTS.some((p) => url.includes(p));
    if (status === 401 && !isAuthEndpoint) {
      window.dispatchEvent(new Event("tf:unauthorized"));
    }

    return Promise.reject(error);
  },
);

export const taskApi = {
  createTask: (taskData) => api.post("/task/createTask", taskData),
  getAllTasks: () => api.get("/task/getTaskAll"),
  updateTask: (id, taskData) => api.patch(`/task/updateTask/${id}`, taskData),
  deleteTask: (id) => api.delete(`/task/deleteTaskByID/${id}`),
};

export const usersApi = {
  register: (userData) => api.post("/users/register", userData),
  login: (credentials) => api.post("/users/login", credentials),
  logout: () => api.post("/users/logout"),
  me: () => api.get("/users/me"),
  getAll: () => api.get("/users/getUsersAll"),
  updateById: (id, userData) => api.patch(`/users/updateUserByID/${id}`, userData),
  deleteById: (id) => api.delete(`/users/deleteUserByID/${id}`),
};
```

> ❌ Don't create a second axios instance just for auth. One instance = one place for
> `withCredentials`, interceptors, and the base URL.
> ❌ Don't attach an `Authorization` header when using cookies. Pick one transport.

---

## Step 13 — `AuthContext` (the single source of truth)

Why a context instead of `localStorage.getItem("token")`:
- With httpOnly cookies, JS cannot read the token. The source of truth is `GET /me`.
- `status` prevents the "flash of login page" while `/me` is in flight.
- Components get `user.role` for UI decisions without decoding anything.

### `src/auth/AuthContext.jsx` (create)

```jsx
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { usersApi } from "../services/api.js";

const AuthContext = createContext(null);

/**
 * AuthProvider — owns the session state for the whole app.
 *
 * status:
 *   "loading"       -> we are asking GET /me; render a spinner, not the login page
 *   "authenticated" -> user is set
 *   "anonymous"     -> no valid session
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState("loading");

  /**
   * Ask the server who we are. This is the ONLY reliable check when the token
   * lives in an httpOnly cookie (JS cannot read it).
   */
  const refresh = useCallback(async () => {
    try {
      const { data } = await usersApi.me();
      setUser(data.user);
      setStatus("authenticated");
      return data.user;
    } catch {
      // 401 is expected when there is no session.
      setUser(null);
      setStatus("anonymous");
      return null;
    }
  }, []);

  // Bootstrap once on mount.
  // (React StrictMode runs this twice in dev; GET /me is safe to repeat.)
  useEffect(() => {
    refresh();
  }, [refresh]);

  // The axios interceptor fires this when any non-auth request returns 401.
  useEffect(() => {
    const onUnauthorized = () => {
      setUser(null);
      setStatus("anonymous");
    };
    window.addEventListener("tf:unauthorized", onUnauthorized);
    return () => window.removeEventListener("tf:unauthorized", onUnauthorized);
  }, []);

  const login = useCallback(async (credentials) => {
    const { data } = await usersApi.login(credentials);
    setUser(data.user);
    setStatus("authenticated");
    return data.user;
  }, []);

  const register = useCallback(async (payload) => {
    const { data } = await usersApi.register(payload);
    setUser(data.user);
    setStatus("authenticated");
    return data.user;
  }, []);

  const logout = useCallback(async () => {
    try {
      await usersApi.logout(); // clears the httpOnly cookie server-side
    } finally {
      // Even if the network call fails, drop local state.
      setUser(null);
      setStatus("anonymous");
    }
  }, []);

  const value = useMemo(
    () => ({
      user,
      status,
      isAuthenticated: status === "authenticated",
      /** UI helper only — the server enforces the real rule. */
      hasRole: (...roles) => Boolean(user && roles.includes(user.role)),
      login,
      register,
      logout,
      refresh,
    }),
    [user, status, login, register, logout, refresh],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/** Hook with a guard so a missing provider fails loudly instead of silently. */
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside <AuthProvider>");
  }
  return ctx;
}
```

---

## Step 14 — Mount the provider

### `src/main.jsx` (edit imports and the tree)

```jsx
import { AuthProvider } from "./auth/AuthContext.jsx";

// ...inside the existing tree, wrap <App />:
<BrowserRouter>
  <CssBaseline enableColorScheme />
  <AuthProvider>
    <RateLimitProvider>
      <App />
      <RateLimitHost />
    </RateLimitProvider>
  </AuthProvider>
</BrowserRouter>
```

`AuthProvider` must be **inside** `BrowserRouter` if you ever navigate from it, and
**above** `App` so every route can call `useAuth()`.

---

## Step 15 — `ProtectedRoute`

### `src/auth/ProtectedRoute.jsx` (recreate)

```jsx
import { Navigate, Outlet, useLocation } from "react-router";
import Box from "@mui/material/Box";
import CircularProgress from "@mui/material/CircularProgress";

import { useAuth } from "./AuthContext.jsx";

/**
 * Route guard.
 *
 * - status "loading": still asking GET /me -> show a spinner, do NOT redirect.
 *   Redirecting here causes the classic "login page flash" on refresh.
 * - anonymous: send to /login and remember where they wanted to go.
 * - roles: optional allow-list. A logged-in user with the wrong role goes home.
 *
 * This is UX. The API must enforce the same rules.
 */
function ProtectedRoute({ roles }) {
  const { status, user } = useAuth();
  const location = useLocation();

  if (status === "loading") {
    return (
      <Box sx={{ display: "grid", placeItems: "center", minHeight: "100vh" }}>
        <CircularProgress />
      </Box>
    );
  }

  if (status !== "authenticated") {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (roles?.length && !roles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}

export default ProtectedRoute;
```

---

## Step 16 — Route wiring

### `src/App.jsx` (replace)

```jsx
import { Routes, Route, Navigate } from "react-router";

import AppLayout from "./components/AppLayout.jsx";
import Board from "./components/Board.jsx";
import MyTask from "./components/MyTask.jsx";
import Login from "./auth/Login.jsx";
import Register from "./auth/Register.jsx";
import ProtectedRoute from "./auth/ProtectedRoute.jsx";

function App() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Any authenticated user */}
      <Route element={<ProtectedRoute />}>
        <Route path="/" element={<AppLayout><Board /></AppLayout>} />
        <Route path="/my-tasks" element={<AppLayout><MyTask /></AppLayout>} />
        <Route path="/team" element={<AppLayout><Board /></AppLayout>} />
      </Route>

      {/* Admin only */}
      <Route element={<ProtectedRoute roles={["admin"]} />}>
        <Route path="/admin/users" element={<AppLayout><Board /></AppLayout>} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
```

Replace the admin `Board` placeholder with your real `AddUsers`/`DeleteUsers` screen
when you wire it in step 20.

---

## Step 17 — Login

### `src/auth/Login.jsx` (the important edits)

```jsx
import { useLocation, useNavigate, Navigate } from "react-router";
import { useAuth } from "./AuthContext.jsx";

function Login() {
  const { login, status } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  // ...existing useState / validate / update / handleBlur stay the same...

  // Already signed in? Go home. Check status, not a localStorage token.
  if (status === "authenticated") {
    return <Navigate to="/" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();

    const nextErrors = validate(values);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setFormError("Please fill in the highlighted fields.");
      summaryRef.current?.focus();
      return;
    }

    setLoading(true);
    setFormError("");

    try {
      await login({
        username: values.identifier.trim(),
        password: values.password,
      });

      // Return the user to the page they originally wanted.
      const from = location.state?.from?.pathname || "/";
      navigate(from, { replace: true });
    } catch (err) {
      const message =
        err?.response?.data?.message || "Unable to sign in. Please try again.";
      setFormError(message);
      summaryRef.current?.focus();
    } finally {
      setLoading(false);
    }
  };

  // ...the JSX stays exactly as it is...
}
```

Notes:
- Delete the `onAuthenticated` prop. Auth state lives in the context.
- `replace: true` prevents the login page from staying in the back-button history.

---

## Step 18 — Register

### `src/auth/Register.jsx` (the important edits)

```jsx
import { useNavigate, Navigate } from "react-router";
import { useAuth } from "./AuthContext.jsx";

function Register() {
  const { register, status } = useAuth();
  const navigate = useNavigate();

  // ...existing state/validate stay the same...

  if (status === "authenticated") {
    return <Navigate to="/" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();

    const nextErrors = validate(values);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setFormError("Please fill in the highlighted fields.");
      summaryRef.current?.focus();
      return;
    }

    setLoading(true);
    setFormError("");

    try {
      // The backend auto-logs-in on register (it sets the cookie).
      await register({
        username: values.username.trim(),
        email: values.email.trim(),
        password: values.password,
      });
      navigate("/", { replace: true });
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        "Unable to create your account. Please try again.";
      setFormError(message);
      summaryRef.current?.focus();
    } finally {
      setLoading(false);
    }
  };

  // ...JSX unchanged...
}
```

---

## Step 19 — Logout + role-aware UI

### 19.1 `src/components/Header.jsx`

Add an `onLogout` prop and call it from the existing "Sign out" item.

```jsx
function Header({
  // ...existing props...
  user = { name: "User", role: "" },
  onLogout,
}) {
  // ...
  <MenuItem
    onClick={() => {
      setAnchorEl(null);
      onLogout?.();
    }}
    dense
    sx={{ color: "error.main" }}
  >
    <LogoutIcon fontSize="small" sx={{ mr: 1.25 }} />
    Sign out
  </MenuItem>
```

### 19.2 `src/components/AppLayout.jsx`

Feed the real user in and wire logout.

```jsx
import { useAuth } from "../auth/AuthContext.jsx";

function AppLayout({ children }) {
  const { user, logout } = useAuth();
  // ...

  <Header
    title={titleForPath(location.pathname)}
    onMenuClick={() => setMobileOpen((v) => !v)}
    drawerOpen={mobileOpen}
    user={{
      name: user?.username || "User",
      role: user?.role || "",
      avatarUrl: "",
    }}
    onLogout={logout}
  />
```

### 19.3 Role-based navigation (UX only)

In `src/components/navigation/navConfig.js`, tag admin items:

```js
export const DEFAULT_NAV_ITEMS = [
  { id: "board", label: "Board", path: "/", icon: SpaceDashboardIcon },
  { id: "my-tasks", label: "My Tasks", path: "/my-tasks", icon: TaskAltIcon },
  { id: "team", label: "Team", path: "/team", icon: GroupsIcon },
  {
    id: "users",
    label: "Users",
    path: "/admin/users",
    icon: GroupsIcon,
    roles: ["admin"], // hide from everyone else
  },
];
```

Filter in `SidePanel`:

```jsx
import { useAuth } from "../auth/AuthContext.jsx";

function SidePanel({ navItems = DEFAULT_NAV_ITEMS, ...rest }) {
  const { user } = useAuth();

  const visibleNav = navItems.filter(
    (item) => !item.roles || item.roles.includes(user?.role),
  );

  // ...map over visibleNav instead of navItems...
}
```

> ⚠️ This only hides the link. The `/admin/users` route is still guarded by
> `<ProtectedRoute roles={["admin"]} />`, and the API still returns `403`.

---

## Step 20 — Admin screens

`src/components/AdminComponent/AddUsers.jsx` and `DeleteUsers.jsx` are mockups. Wire
them through `usersApi` and let the server enforce the rules.

```jsx
import { useEffect, useState } from "react";
import { usersApi } from "../../services/api.js";

function AddUsers() {
  const [users, setUsers] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    usersApi
      .getAll()
      .then(({ data }) => setUsers(data))
      .catch((err) =>
        setError(err?.response?.data?.message || "Could not load users"),
      );
  }, []);

  // ...
}
```

Remember: even if someone edits the React bundle and renders this page, the API call
still requires an admin cookie and returns `403` otherwise.

---

# PART C — RULES

## 6. Do's and Don'ts

### Authentication

| ✅ Do | ❌ Don't |
|---|---|
| Verify with `jwt.verify(token, secret, { algorithms: ["HS256"] })` | Use `jwt.decode()` for auth — it does not verify the signature |
| Re-read the user (and role) from the DB in the middleware | Trust `role` inside the JWT for authorization |
| Return `401` for missing/invalid/expired tokens | Return `400` or `500` for auth failures |
| Use generic "Invalid username or password" | Say "user not found" or "wrong password" (account enumeration) |
| Keep the secret ≥ 32 random chars in `.env` (gitignored) | Commit secrets or hardcode a fallback like `"secret"` |
| Fail fast at boot if the secret is missing | Let `jwt.sign` run with `undefined` |
| Keep access tokens short (15m) | Issue 30-day access tokens with no revocation plan |
| Store the token in an httpOnly cookie | Store it in `localStorage` if you can use a cookie |

### Authorization

| ✅ Do | ❌ Don't |
|---|---|
| `authenticateToken` **before** `authorizeRoles` | Check `req.body.role` or a custom header |
| Return `403` when identity is known but the role is not allowed | Return `403` when the user is not logged in (that is `401`) |
| Scope queries by owner: `{ _id, owner: req.user.id }` | `findByIdAndUpdate(req.params.id)` with no ownership filter (IDOR) |
| Return `404` for other users' resources | Return `403` and confirm the resource exists |
| Stamp `owner: req.user.id` on create | Accept `owner`/`userId` from the request body |
| Enforce every rule again on the server | Rely on hidden buttons / frontend role checks |

### Cookies & CORS

| ✅ Do | ❌ Don't |
|---|---|
| `httpOnly: true` | Expose the token to JS "so it is easier" |
| `secure: true` in production | Set `secure: true` while testing over plain `http://localhost` |
| Same `path`/`sameSite`/`secure` when setting and clearing | Clear with different options (the cookie survives "logout") |
| `credentials: true` + an explicit origin allowlist | `origin: "*"` with credentials (browsers reject it) |
| `sameSite: "lax"` in dev, `"none" + secure` for cross-site prod | Assume CORS is CSRF protection (it is not) |
| Add an Origin check for unsafe methods when using `SameSite=None` | Rely only on CORS for cookie-based writes |

### Frontend

| ✅ Do | ❌ Don't |
|---|---|
| Bootstrap session with `GET /me` on load | Decide "logged in" from `localStorage.getItem("token")` |
| Have a `loading` state before redirecting | Redirect on the first render and flash the login page |
| Use one axios instance with `withCredentials` | Create a second instance for auth with different settings |
| Navigate back to `location.state.from` after login | Always dump the user on `/` |
| Handle `401` by clearing state | Retry a `401` in an infinite loop |
| Treat role checks as UX | Assume hiding a nav item secures the route |

### Data & errors

| ✅ Do | ❌ Don't |
|---|---|
| `select: false` on `password`, `.select("+password")` only in login | Return the whole user document |
| Project fields explicitly in list endpoints | `User.find()` and ship hashes to the browser |
| Whitelist updatable fields (`username`, `email`) | `findByIdAndUpdate(id, req.body)` (mass assignment → role escalation) |
| `console.error` the real error, return a generic message | Return `error.stack` or `error.message` from a 500 |
| Prevent an admin from deleting themselves | Allow the last admin to disappear |
| Rate-limit login separately | Rely only on a global limiter |

---

## 7. Security checklist (tick before calling it done)

- [ ] `.env` is gitignored; `JWT_SUPER_DUPER_SECRET_KEY` is ≥ 32 random chars
- [ ] `env.js` is the first import in `server.js` and `app.js`
- [ ] `cookieParser()` is registered before the routes
- [ ] `CORS credentials: true` + explicit origins (no `*`)
- [ ] JWT signed and verified with `HS256` pinned
- [ ] Token payload has only `sub` and `role`
- [ ] `authenticateToken` re-reads the user from MongoDB
- [ ] `401` vs `403` used correctly
- [ ] `register` ignores any `role` in the body
- [ ] Login uses a generic error and returns `401`
- [ ] Login is rate-limited
- [ ] `password` is `select: false`; no endpoint returns it
- [ ] Update endpoints whitelist fields (no mass assignment)
- [ ] Admin routes guarded by `authorizeRoles("admin")`
- [ ] Self-or-admin guard on `PATCH /users/:id`
- [ ] Admins cannot delete themselves
- [ ] Task routes require auth; queries are owner-scoped
- [ ] Frontend bootstraps with `/me` and has a `loading` state
- [ ] Logout calls the API and clears local state
- [ ] `401` interceptor does not loop on `/me`, `/login`, `/register`
- [ ] No token in `localStorage` and no token in the login response body

---

## 8. Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| Server crashes at boot: `JWT_SUPER_DUPER_SECRET_KEY must be...` | `env.js` not imported first, or `.env` not found | First line of `server.js`/`app.js`; check the absolute path in `env.js` |
| Login returns `200` but `/me` is `401` | Cookie not stored | Check `Set-Cookie` in DevTools → Application → Cookies; `secure` over http; `SameSite=None` without `secure` |
| Cookie appears but is not sent | CORS / `withCredentials` | `credentials: true` on the server, `withCredentials: true` on axios |
| `req.cookies` is `undefined` | `cookieParser()` missing or after routes | Register it before `app.use("/api/v1/...")` |
| Every request is `401` right after login | Wrong cookie name constant | Import `ACCESS_TOKEN_COOKIE` in both places |
| `JsonWebTokenError: invalid algorithm` | Verify options missing/incorrect | `{ algorithms: ["HS256"] }` on verify, `algorithm: "HS256"` on sign |
| Logout does nothing | `clearCookie` options differ | Use the exact same `path`/`sameSite`/`secure` object |
| Role change does not take effect | Role read from the token only | Re-read the user in `authenticateToken` |
| Admin route returns `403` for an admin | Token signed before promotion | Log out/in, or call `/me`; the DB role is correct but the token is stale only if you trust the token |
| Login page flashes on refresh | Redirecting while `status === "loading"` | Render the spinner first |
| Infinite `401` requests | Interceptor retries | Only dispatch the event; never retry inside the interceptor |
| Rate limiter blocks testing | Upstash global limiter (10/10s) | Wait, or temporarily raise the limit |
| Tasks vanish after adding `owner` | Old documents have no owner | Backfill or delete test data |
| Two users cannot create the same task title | Global unique index on `taskTitle` | Compound unique index `{ owner: 1, taskTitle: 1 }` |

---

## 9. Implementation checklist (in order)

**Backend**

- [ ] 1. `backend/config/env.js` + first-line import in `server.js` / `app.js`
- [ ] 2. Model hardening (`role` index, `toJSON`, keep `select: false`)
- [ ] 3. `jwtUtils.js`: `signAccessToken` + `verifyAccessToken`
- [ ] 4. `cookieUtils.js`: constant + set/clear
- [ ] 5. `authMiddlewares.js`: authenticate + roles + self-or-role
- [ ] 6. `user.controller.js`: register/login/logout/me + projections
- [ ] 7. `user.routes.js`: public / auth / admin / self
- [ ] 8. `app.js`: cookieParser + CSRF origin + 404 + error handler
- [ ] 9. Tasks: `owner` field + protected routes + scoped queries
- [ ] 10. Promote the first admin in MongoDB
- [ ] 11. `curl` matrix passes (401 / 403 / 200 / 404)

**Frontend**

- [ ] 12. Rewrite `src/services/api.js` (one client, `withCredentials`, `usersApi`)
- [ ] 13. Create `src/auth/AuthContext.jsx`
- [ ] 14. Wrap the app in `AuthProvider`
- [ ] 15. Recreate `src/auth/ProtectedRoute.jsx`
- [ ] 16. Wire `/login`, `/register`, protected routes in `App.jsx`
- [ ] 17. Login uses `useAuth().login` + redirect to `from`
- [ ] 18. Register uses `useAuth().register` + redirect home
- [ ] 19. Header logout + role-aware nav
- [ ] 20. Admin screens use `usersApi` (server still enforces)

**Final pass**

- [ ] Refresh the page while logged in → stays logged in
- [ ] Refresh while logged out → `/login`
- [ ] Wrong password → `401` message, no crash
- [ ] Logged-in user opens `/admin/users` → redirected
- [ ] Logged-in user calls an admin API directly → `403`
- [ ] Expired/tampered cookie → redirected to `/login`
- [ ] Logout → cookie gone, back to `/login`

---

## Appendix A — Why cookie over localStorage (quick comparison)

| | httpOnly cookie | localStorage + Bearer |
|---|---|---|
| Readable by XSS | ❌ no | ✅ yes |
| Needs `withCredentials` / CORS config | ✅ yes | ❌ no |
| CSRF risk | ⚠️ yes → SameSite + origin check | ❌ no (no ambient credential) |
| Survives refresh | ✅ yes | ✅ yes |
| Easy to debug | ⚠️ DevTools → Cookies | ✅ DevTools → Application |
| Logout | clear cookie server-side | delete key client-side |

**Rule:** pick one. Sending both a cookie and a Bearer header is a common source of
"works in Postman, fails in the browser" bugs.

## Appendix B — What comes after this

1. **Refresh tokens** — a long-lived httpOnly cookie + rotation, so users are not kicked
   out every 15 minutes. Access tokens stay short.
2. **Revocation** — add `tokenVersion` to the user; include it in the JWT; reject if it
   does not match. Bump it on "log out everywhere" or password change.
3. **Manager scope** — replace `taskScope`'s `{ owner: user.id }` with a team query.
4. **Audit log** — record who changed/deleted what, for admin actions.
5. **Tests** — at minimum: 401 without cookie, 403 for the wrong role, 200 for the owner,
   404 for someone else's resource.

// Import order matters: backend/config/env.js must run first so that
// process.env.JWT_SUPER_DUPER_SECRET_KEY is populated before this module is
// evaluated. server.js and app.js import "./config/env.js" as their first line.
import jwt from "jsonwebtoken";

// ---------------------------------------------------------------------------
// Config is validated ONCE at import time.
// Fail fast: a missing secret must crash the server at boot, not silently sign
// tokens with `undefined` (that was the old bug: every verify then failed).
//
// Use a random 32+ char value, e.g.:
//   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
// ---------------------------------------------------------------------------
const JWT_SECRET = process.env.JWT_SUPER_DUPER_SECRET_KEY;

if (!JWT_SECRET || JWT_SECRET.length < 32) {
  throw new Error(
    "JWT_SUPER_DUPER_SECRET_KEY must be set and at least 32 characters long",
  );
}

// jsonwebtoken accepts "15m", "1h", "900" (seconds), etc.
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "15m";

/**
 * Create a signed access token for a user document.
 *
 * Payload rules:
 *  - Keep it SMALL. A JWT is signed, NOT encrypted — anyone can base64-decode it.
 *  - `sub` is the standard "subject" claim; use it for the user id.
 *  - `role` here is a convenience snapshot for the client UI.
 *    It is NEVER trusted for authorization; the middleware re-reads the role
 *    from the database.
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
 * Verify signature + expiry. Throws TokenExpiredError / JsonWebTokenError.
 *
 * `algorithms: ["HS256"]` is mandatory hardening: without it, older
 * jsonwebtoken versions were vulnerable to algorithm-confusion attacks
 * (e.g. a token signed with `alg: "none"`).
 */
export function verifyAccessToken(token) {
  return jwt.verify(token, JWT_SECRET, { algorithms: ["HS256"] });
}

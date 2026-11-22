import { User } from "../model/user.model.js";
import { verifyAccessToken } from "../utils/jwtUtils.js";
import { ACCESS_TOKEN_COOKIE } from "../utils/cookieUtils.js";

/**
 * authenticateToken — answers "WHO is calling?"
 *
 * Runs on every protected route. On success it sets `req.user` to a small,
 * server-derived object. Downstream code must ONLY trust `req.user`,
 * never anything the client sent (body/query/headers).
 */
export async function authenticateToken(req, res, next) {
  try {
    // 1) Primary source: httpOnly cookie.
    //    Fallback to `Authorization: Bearer ...` is optional — handy for
    //    Postman/scripts. Remove it if you want cookie-only.
    const header = req.headers.authorization || "";
    const bearer = header.startsWith("Bearer ") ? header.slice(7).trim() : null;
    const token = req.cookies?.[ACCESS_TOKEN_COOKIE] || bearer;

    if (!token) {
      // 401: we cannot identify the caller at all.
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

    // 3) Re-read the user. WHY: the role inside the JWT is a snapshot.
    //    If you demote an admin, their old token still says "admin" until it
    //    expires. Loading from the DB makes role changes take effect
    //    immediately. It also catches deleted accounts.
    const user = await User.findById(payload.sub).select("username email role");

    if (!user) {
      // Valid token, but the account is gone → treat as unauthenticated.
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
    // Infrastructure failure (DB down) is a 500, not a 401.
    // Masking it as auth failure makes outages look like bad credentials.
    return next(error);
  }
}

/**
 * authorizeRoles — answers "Is this ROLE allowed?"
 *
 * Must run AFTER authenticateToken, because it depends on req.user.
 * Usage: router.get("/x", authenticateToken, authorizeRoles("admin"), handler)
 */
export function authorizeRoles(...allowedRoles) {
  return (req, res, next) => {
    // Defensive: this means the route forgot authenticateToken.
    if (!req.user) {
      return res.status(401).json({ message: "Authentication required" });
    }

    if (!allowedRoles.includes(req.user.role)) {
      // 403: identity is known, permission is not.
      return res.status(403).json({ message: "Insufficient permissions" });
    }

    return next();
  };
}

/**
 * authorizeSelfOrRoles — "this record is mine" OR "my role allows it".
 *
 * For routes like PATCH /users/:id, where the :id must match the caller.
 * Keep record-level rules like this next to the route, not buried in the
 * controller, so the policy is visible at a glance.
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

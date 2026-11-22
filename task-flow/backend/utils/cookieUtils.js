// One constant, used by the setter, the clearer, and the middleware.
// A typo in one place silently breaks auth, so never duplicate this string.
export const ACCESS_TOKEN_COOKIE = "tf_access_token";

const isProd = process.env.NODE_ENV === "production";

// SameSite behaviour:
//  - Dev: the Vite proxy makes the API same-origin (localhost:5173 -> /api),
//    so "lax" is enough.
//  - Prod with a separate API origin: the cookie is cross-site, so it MUST be
//    "none" AND secure:true, or the browser will refuse to send it.
const sameSite = (
  process.env.COOKIE_SAME_SITE || (isProd ? "none" : "lax")
).toLowerCase();

// These options must be IDENTICAL when setting and clearing the cookie.
const cookieOptions = {
  httpOnly: true,                        // JS (and XSS) cannot read it
  secure: isProd || sameSite === "none", // HTTPS only when required
  sameSite,
  path: "/",                             // sent to every API path
  // No maxAge => session cookie: gone when the browser closes.
  // The JWT itself still expires in 15m. Persistent login needs a refresh
  // token, which is deliberately out of scope for this step.
};

export function setAccessTokenCookie(res, token) {
  res.cookie(ACCESS_TOKEN_COOKIE, token, cookieOptions);
}

export function clearAccessTokenCookie(res) {
  // clearCookie must receive the SAME path/sameSite/secure, otherwise the
  // browser keeps the original cookie and "logout" appears to do nothing.
  res.clearCookie(ACCESS_TOKEN_COOKIE, cookieOptions);
}

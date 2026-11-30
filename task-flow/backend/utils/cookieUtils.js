
export const ACCESS_TOKEN_COOKIE = "tf_access_token";

const isProd = process.env.NODE_ENV === `production`;


const sameSite = (process.env.COOKIE_SAME_SITE || (isProd? "none" : "lax")).toLowerCase();


// These options MUST be identical when setting and clearing the cooki

const cookieOptions = {
    httpOnly: true,
    secure: isProd || sameSite === "none",
    sameSite,
    path: "/"
     // sent to every API path
    // No maxAge => session cookie: gone when the browser closes.
  // The JWT still expires in 15m. "Remember me" needs a refresh token,
  // which is deliberately out of scope for this step.
}

export function setAccessTokenCookie(res, token){
    res.cookie(ACCESS_TOKEN_COOKIE, token, cookieOptions);
}
export function clearAccessTokenCookie(res){
    res.clearCookie(ACCESS_TOKEN_COOKIE, cookieOptions)
}

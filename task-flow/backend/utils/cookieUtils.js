
export const ACCESS_TOKEN_COOKIE = "tf_access_token";

const isProd = process.env.NODE_ENV === `production`;


const sameSite = (process.env.COOKIE_SAME_SITE || (isProd? "none" : "lax")).toLowerCase();


// These options MUST be identical when setting and clearing the cookie.

const baseCookieOptions = {
    httpOnly: true,
    secure: isProd || sameSite === "none",
    sameSite,
    path: "/",
};

// 30 minutes to match JWT_EXPIRES_IN so the cookie lives as long as the session.
const cookieOptions = {
    ...baseCookieOptions,
    maxAge: 30 * 60 * 1000,
};

export function setAccessTokenCookie(res, token){
    res.cookie(ACCESS_TOKEN_COOKIE, token, cookieOptions);
}
export function clearAccessTokenCookie(res){
    res.clearCookie(ACCESS_TOKEN_COOKIE, baseCookieOptions)
}

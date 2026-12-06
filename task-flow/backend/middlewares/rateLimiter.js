


import rateLimit from "../config/upstash.js";



const rateLimiter = async (req, res, next) => {

    // Per client, not one bucket shared by everyone. req.ip is the real client
    // address thanks to `app.set("trust proxy", 1)` in app.js.
    const key = req.ip || (req.headers["x-forwarded-for"] || "").split(",")[0].trim() || "global";

    try{
        const { success, reset } = await rateLimit.limit(key);

        if(!success){
            const retryAfter = Math.max(0, Math.ceil((reset - Date.now()) / 1000));
            res.set("Retry-After", String(retryAfter));
            return res.status(429).json({
                message: "Too many requests, please try again later",
                retryAfter,
            })
        }
        next();
    }catch(e){
        // Fail open: an unavailable Redis instance must not take the API down.
        console.log("Rate limit error", e);
        next();
    }
}

export default rateLimiter;
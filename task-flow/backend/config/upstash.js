// Rate limit config
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

import dotenv from "dotenv";

dotenv.config();

// 100 requests / 2 minutes (≈50/min) for normal SPA navigation.
// Login and task creation keep their own stricter 20/min limiters.
const max = Number(process.env.RATE_LIMIT_MAX) || 100;
const window = process.env.RATE_LIMIT_WINDOW || "2 m";

const rateLimit = new Ratelimit({
    redis: Redis.fromEnv(),
    limiter: Ratelimit.slidingWindow(max, window)
});

export default rateLimit;
// Rate limit config
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

import dotenv from "dotenv";

dotenv.config();

const max = Number(process.env.RATE_LIMIT_MAX) || 20;
const window = process.env.RATE_LIMIT_WINDOW || "1 m";

const rateLimit = new Ratelimit({
    redis: Redis.fromEnv(),
    limiter: Ratelimit.slidingWindow(max, window)
});

export default rateLimit;
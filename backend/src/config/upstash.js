import "dotenv/config";
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

const redisConfigured = Boolean(
  process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN,
);

const window = process.env.RATE_LIMIT_WINDOW ?? "60 s";
const limit = Number.parseInt(process.env.RATE_LIMIT_MAX ?? "100", 10);

if (!Number.isInteger(limit) || limit < 1) {
  throw new Error("RATE_LIMIT_MAX must be a positive integer.");
}

const redis = redisConfigured ? Redis.fromEnv() : null;

const ratelimit = redis
  ? new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(limit, window),
      analytics: true,
      prefix: "thinkboard:ratelimit",
    })
  : null;

// Apply a separate, stricter limit to authentication endpoints.
// This helps slow repeated login and password-reset attempts.

export const authRatelimit = redis
  ? new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(10, "15 m"),
      analytics: true,
      prefix: "thinkboard:auth-ratelimit",
    })
  : null;

if (!ratelimit) {
  console.warn(
    "Upstash rate limiting is disabled: configure Upstash credentials.",
  );
}

export default ratelimit;

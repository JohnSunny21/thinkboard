import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import dotenv from "dotenv";

dotenv.config();

// create a ratelimiter that allows 100 requests per 60 seconds

let ratelimit = null;

const hasUpstashCredentials =
  process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN;

if (hasUpstashCredentials) {
  const redis = Redis.fromEnv();

  ratelimit = new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(100, "60 s"),

    // A prefix to distinguish this application's rate limit keys.
    prefix: "thinkboard:ratelimit",
  });
}

export default ratelimit;

import { authRatelimit } from "../config/upstash.js";

// Restrict repeated authentication attempts by client IP.
const authRateLimiter = async (req, res, next) => {
  // Local development without Upstash can still proceed.
  if (!authRatelimit) {
    return next();
  }

  try {
    const identifier = req.ip || req.socket.remoteAddress || "unknown";

    const { success, reset } = await authRatelimit.limit(identifier);

    if (!success) {
      if (reset) {
        res.setHeader(
          "Retry-After",
          String(Math.max(1, Math.ceil((reset - Date.now()) / 1000))),
        );
      }

      return res.status(429).json({
        message: "Too many authentication attempts. Try again later.",
      });
    }

    return next();
  } catch (error) {
    return next(error);
  }
};

export default authRateLimiter;

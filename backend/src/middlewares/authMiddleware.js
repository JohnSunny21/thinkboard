import jwt from "jsonwebtoken";
import User from "../models/User.js";

// Verify the JWT from the HttpOnly cookie before allowing
// the request to access a protected route.

const authMiddleware = async (req, res, next) => {
  const cookieName = process.env.COOKIE_NAME || "thinkboard_token";
  const token = req.cookies?.[cookieName];

  if (!token) {
    return res.status(401).json({
      message: "Authentication required. Please log in.",
    });
  }

  try {
    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is not configured.");
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Check that the account still exists.
    // tokenVersion also invalidates JWTs issued before a password reset.

    const user = await User.findById(decoded.sub).select("_id tokenVersion");

    if (!user || user.tokenVersion !== (decoded.ver ?? 0)) {
      return res.status(401).json({
        message: "Your session is invalid. Please log in again.",
      });
    }

    // Attach the authenticated user's identity to the request.
    // Controllers can now use req.user.id.
    req.user = {
      id: user._id.toString(),
    };

    return next();
  } catch (error) {
    // Expired or invalid JWTs are authentication failures,
    // not internal server errors.
    if (
      error.name === "JsonWebTokenError" ||
      error.name === "TokenExpiredError" ||
      error.name === "NotBeforeError"
    ) {
      return res.status(401).json({
        message: "Your session is invalid or expired. Please log in again.",
      });
    }

    // Database or configuration errors go to Express error handling
    return next(error);
  }
};

export default authMiddleware;

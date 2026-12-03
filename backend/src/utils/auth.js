import jwt from "jsonwebtoken";

const getCookieName = () => {
  return process.env.COOKIE_NAME || "thinkboard_token";
};

const getCookieOptions = () => {
  const isProduction = process.env.NODE_ENV === "production";
  const secure = isProduction || process.env.COOKIE_SECURE === "true";
  const sameSite = process.env.COOKIE_SAME_SITE || "lax";

  // SameSite=None requires Secure cookies in modern browsers.
  if (sameSite === "none" && !secure) {
    throw new Error("SameSite=None cookies require COOKIE_SECURE=true.");
  }

  return {
    httpOnly: true,
    secure,
    sameSite,
    path: "/",
    maxAge: Number(
      process.env.JWT_COOKIE_MAX_AGE_MS || 7 * 24 * 60 * 60 * 1000,
    ),
  };
};

// Create a JWT containing the user's ID and token version.
// Do not put passwords or other secrets in a JWT payload.

export const setAuthCookie = (res, user) => {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is not configured.");
  }

  const token = jwt.sign(
    {
      sub: user._id.toString(),
      ver: user.tokenVersion || 0,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRES_IN || "7d",
    },
  );

  res.cookie(getCookieName(), token, getCookieOptions());
};

// Clear the authentication cookie using the same cookie
// identity settings that were used when it was created.
export const clearAuthCookie = (res) => {
  const options = getCookieOptions();

  delete options.maxAge;

  res.clearCookie(getCookieName(), options);
};

// Return only the fields safe for the frontend.
export const toPublicUser = (user) => ({
  id: user._id.toString(),
  email: user.email,
  createdAt: user.createdAt,
});

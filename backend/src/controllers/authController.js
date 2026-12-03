import bcrypt from "bcryptjs";
import crypto from "node:crypto";

import User from "../models/User.js";

import { clearAuthCookie, setAuthCookie, toPublicUser } from "../utils/auth.js";

import {
  isMailerConfigured,
  sendPasswordResetEmail,
} from "../config/mailer.js";

// Keep password validation consistent across registration
// and password reset.

const validatePassword = (password) => {
  if (typeof password !== "string") {
    return "Password is required.";
  }

  if (password.length < 8) {
    return "Password must contain at least 8 characters.";
  }

  // bcrypt only uses the first 72 bytes of a password.
  if (Buffer.byteLength(password, "utf8") > 72) {
    return "Password cannot exceed 72 bytes.";
  }

  return null;
};

const normalizeEmail = (email) => {
  return typeof email === "string" ? email.trim().toLowerCase() : "";
};

const isValidEmail = (email) => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

export const register = async (req, res, next) => {
  try {
    const email = normalizeEmail(req.body.email);
    const { password } = req.body;

    if (!isValidEmail(email)) {
      return res.status(400).json({
        message: "Please provide a valid email address.",
      });
    }

    const passwordError = validatePassword(password);

    if (passwordError) {
      return res.status(400).json({
        message: passwordError,
      });
    }

    // Check for an existing account before hashing the password.
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(409).json({
        message: "An account with this email already exists.",
      });
    }

    // bcrypt converts the password into a one way hash
    // Cost factor 12 makes password hashing intentionally expensive.
    const passwordHash = await bcrypt.hash(password, 12);

    const user = await User.create({
      email,
      passwordHash,
    });

    // Automatically log in the user after successful registration.
    setAuthCookie(res, user);

    return res.status(201).json({
      message: "Account created successfully.",
      user: toPublicUser(user),
    });
  } catch (error) {
    // A unique email index also protects against simultneous
    // registration requests for the same email.
    if (error.code === 11000) {
      return res.status(409).json({
        message: "An account with this email already exists.",
      });
    }

    return next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const email = normalizeEmail(req.body.email);
    const { password } = req.body;

    if (!isValidEmail(email) || typeof password !== "string" || !password) {
      return res.status(400).json({
        message: "Email and password are required.",
      });
    }

    // passwordHash has select: false in the User schema.
    // Explicitly request if for password verification.
    const user = await User.findOne({ email }).select("+passwordHash");

    // Use the same response for unknown email and incorrect password.
    // This avoids revealing whether an account exists.
    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password.",
      });
    }

    const passwordMatches = await bcrypt.compare(password, user.passwordHash);

    if (!passwordMatches) {
      return res.status(401).json({
        message: "Invalid email or password.",
      });
    }

    // Issue a JWT in an HttpOnly cookie after successful login.
    setAuthCookie(res, user);

    return res.status(200).json({
      message: "Login successful.",
      user: toPublicUser(user),
    });
  } catch (error) {
    return next(error);
  }
};

export const logout = async (req, res) => {
  // Remove the authentication cookie from the browser.

  clearAuthCookie(res);

  return res.status(200).json({
    message: "Logged out successfully.",
  });
};

//GET CURRENT USER

export const getCurrentUser = async (req, res, next) => {
  try {
    // req.user is populated by authMiddleware.
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(401).json({
        message: "User account no longer exists.",
      });
    }

    return res.status(200).json({
      user: toPublicUser(user),
    });
  } catch (error) {
    return next(error);
  }
};

// FORGOT PASSWORD
export const forgotPassword = async (req, res, next) => {
  try {
    const email = normalizeEmail(req.body.email);

    if (!isValidEmail(email)) {
      return res.status(400).json({
        message: "Please provide a valid email address.",
      });
    }

    // Check email configuration before looking up the account.
    // This avoids returning different responses for known and
    // unknown emails just because SMTP is not configured.

    if (!isMailerConfigured()) {
      return res.status(503).json({
        message: "Password reset email is not configured yet.",
      });
    }

    const user = await User.findOne({ email });

    // Do not reveal whether an email address is registered.
    if (!user) {
      return res.status(200).json({
        message: "If an account exists. a password reset link will be sent.",
      });
    }

    // Generate a cryptographically random, single-use reset token.
    const resetToken = crypto.randomBytes(32).toString("hex");

    // Store only its SHA-256 hash in MongoDB.
    const resetTokenHash = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");

    const ttlMinutes = Number.parseInt(
      process.env.PASSWORD_RESET_TOKEN_TTL_MINUTES || "15",
      10,
    );

    if (!Number.isInteger(ttlMinutes) || ttlMinutes < 1) {
      throw new Error("PASSWORD_RESET_TOKEN_TTL_MINUTES must be positive.");
    }

    user.passwordResetTokenHash = resetTokenHash;
    user.passwordResetExpires = new Date(Date.now() + ttlMinutes * 60 * 1000);

    await user.save();

    const frontendUrl = (
      process.env.FRONTEND_URL || "http://localhost:5173"
    ).replace(/\/+$/, "");

    const resetUrl = `${frontendUrl}/reset-password?token=${encodeURIComponent(resetToken)}`;

    try {
      await sendPasswordResetEmail(user.email, resetUrl);
    } catch (emailError) {
      // Remove the unused token if email delivery fails.
      user.passwordResetTokenHash = undefined;
      user.passwordResetExpires = undefined;
      await user.save();

      // Log the delivery problem without exposing account existence.
      console.error("Password reset email delivery failed: ", emailError);
    }

    return res.status(200).json({
      message: "If an account exists, a password reset link will be sent.",
    });
  } catch (error) {
    return next(error);
  }
};

// RESET PASSWORD

export const resetPassword = async (req, res, next) => {
  try {
    const { token, password } = req.body;

    if (typeof token !== "string" || !/^[a-f0-9]{64}$/i.test(token)) {
      return res.status(400).json({
        message: "Invalid or expired password reset link.",
      });
    }

    const passwordError = validatePassword(password);

    if (passwordError) {
      return res.status(400).json({
        message: passwordError,
      });
    }

    // Hash the raw token from the link so it can be compared
    // with the token hash stored in MongoDB.
    const resetTokenHash = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    const user = await User.findOne({
      passwordResetTokenHash: resetTokenHash,
      passwordResetExpires: { $gt: new Date() },
    }).select("+passwordResetTokenHash +passwordResetExpires");

    if (!user) {
      return res.status(400).json({
        message: "Invalid or expired password reset link.",
      });
    }

    // Hash the new password before saving.
    user.passwordHash = await bcrypt.hash(password, 12);

    // Invalidate previously issued JWTs
    user.tokenVersion += 1;

    // Reset tokens are sinlge-use. Remove them after success.
    user.passwordResetTokenHash = undefined;
    user.passwordResetExpires = undefined;

    await user.save();

    // Do not automatically log in after password reset.
    // Ask the user to log in with the new password.
    clearAuthCookie(res);

    return res.status(200).json({
      message: "Password reset successfully. Please log in.",
    });
  } catch (error) {
    return next(error);
  }
};

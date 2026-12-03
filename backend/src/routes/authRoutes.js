import express from "express";

import {
  register,
  login,
  logout,
  getCurrentUser,
  forgotPassword,
  resetPassword,
} from "../controllers/authController.js";

import authMiddleware from "../middlewares/authMiddleware.js";
import authRateLimiter from "../middlewares/authRateLimiter.js";

const router = express.Router();

// Public authentication endpoints.
// Rate-limit endpoints that can be abused through repeated attempts.
router.post("/register",authRateLimiter,  register);
router.post("/login", authRateLimiter, login);
router.post("/forgot-password", authRateLimiter, forgotPassword);
router.post("/reset-password", authRateLimiter, resetPassword);

// Only logged in users can access their account information.
// or log out from an authenticated session.

router.get("/me", authMiddleware, getCurrentUser);
router.post("/logout", authMiddleware, logout);

export default router;

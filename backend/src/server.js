import "dotenv/config";

import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import path from "node:path";
import { fileURLToPath } from "node:url";
// import dotenv from "dotenv";

import authRoutes from "./routes/authRoutes.js";
import notesRoutes from "./routes/notesRoutes.js";

import { connectDB } from "./config/db.js";
import rateLimiter from "./middlewares/rateLimiter.js";
import errorHandler from "./middlewares/errorHandler.js";
import { NOTFOUND } from "node:dns";

// dotenv.config();

const PORT = Number.parseInt(process.env.PORT ?? "5001", 10);

const app = express();

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(currentDir, "../..");

// Configure CORS using an environment variable.
// Keep localhost as the development default.
const allowedOrigins = (process.env.CLIENT_URL ?? "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.disable("x-powered-by");

// Allow the browser to send cookies with cross-origin API requets.
// The origin must be explicitly allowed when credentials are enabled.
app.use(
  cors({
    origin(origin, callback) {
      // Requests without Origin headers, such as server to server calls,
      // are allowed.
      if (!origin) {
        return callback(null, true);
      }

      return callback(null, allowedOrigins.includes(origin));
    },
    credentials: true,
  }),
);

// Reject state changing browser requests from untrusted origins.
// This is an additional CSRF defense for cookie-based authentication.
// Requests without Origin (such as Postman/Serer-to-server calls)
// are allowed.

app.use((req, res, next) => {
  const stateChangingMethods = ["POST", "PUT", "PATCH", "DELETE"];
  const origin = req.get("Origin");

  if (
    stateChangingMethods.includes(req.method) &&
    origin &&
    !allowedOrigins.includes(origin)
  ) {
    return res.status(403).json({
      message: "Request origin is not allowed.",
    });
  }

  return next();
});

// Parse incoming JSON request bodies.
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));

// Parse incoming cookies before authentication middleware executes.
// The parsed cookies are available in req.cookies.
app.use(cookieParser());

// Health endpoint should be available before rate limiting.
// It allows deployment platforms to check whether the API responds.
app.get("/api/health", (_req, res) => {
  return res.status(200).json({
    status: "ok",
    message: "ThinkBoard API is running.",
    timeStamp: new Date().toISOString(),
  });
});

// Apply rate limiting to API requests.
app.use(rateLimiter);

// Mount authentication endpoints.
app.use("/api/auth", authRoutes);

// Notes routes now require a valid JWT.
app.use("/api/notes", notesRoutes);

// app.use("/api", NOTFOUND);

// Serve the frontend build in production.
if (process.env.NODE_ENV === "production") {
  const frontendDist = path.resolve(projectRoot, "frontend/dist");

  app.use(express.static(frontendDist));

  app.get("*", (req, res) => {
    res.sendFile(path.join(frontendDist, "index.html"));
  });
} else {
  // Return a usefull 404 response for unknown API routes in development.
  app.use("/api", (req, res) => {
    return res.status(404).json({
      success: false,
      message: "API route not found.",
    });
  });
}

// Centralized error handling middleware is a separate file.
app.use(errorHandler);

// Start listening only after MongoDB connects successfully.
// If MongoDB fails, the process exits instead of running a broken API.

const startServer = async () => {
  try {
    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is not configured.");
    }
    await connectDB();

    app.listen(PORT, () => {
      console.log(`ThinkBoard server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Unable to start ThinkBoard:", error.message);
    process.exit(1);
  }
};

startServer();

export default app;

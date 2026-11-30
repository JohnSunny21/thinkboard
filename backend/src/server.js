import express from "express";
import cors from "cors";
import path from "path";
import dotenv from "dotenv";

import notesRoutes from "./routes/notesRoutes.js";
import { connectDB } from "./config/db.js";
import rateLimiter from "./middlewares/rateLimiter.js";
import { timeStamp } from "console";

dotenv.config();

const PORT = process.env.PORT || 5001;

const app = express();

const __dirname = path.resolve();

// Configure CORS using an environment variable.
// Keep localhost as the development default.
const allowedOrigin = process.env.CLIENT_URL || "http://localhost:5173";

app.use(
  cors({
    origin: allowedOrigin,
  }),
);

// Parse incoming JSON request bodies.
app.use(express.json({ limit: "1mb" }));

// Health endpoint should be available before rate limiting.
// It allows deployment platforms to check whether the API responds.
app.get("/api/health", (req, res) => {
  return res.status(200).json({
    success: true,
    message: "ThinkBoard API is running.",
    timeStamp: new Date().toISOString(),
  });
});

// Apply rate limiting to API requests.
app.use(rateLimiter);

// Notes routes
app.use("/api/notes", notesRoutes);

// Serve the frontend build in production.
if (process.env.NODE_ENV === "production") {
  const frontendPath = path.join(__dirname, "../frontend/dist");

  app.use(express.static(frontendPath));

  app.get("*", (req, res) => {
    res.sendFile(path.join(frontendPath, "index.html"));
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

// Centralized error handling middleware.
// Express recognizes this as error middleware because it has 4 arguments.
app.use((error, req, res, next) => {
  console.error("Unhandled application error:", error);

  if (res.headersSent) {
    return next(error);
  }

  // Handle invalid JSON request bodies.
  if (error instanceof SyntaxError && error.status === 400 && "body" in error) {
    return res.status(400).json({
      success: false,
      message: "Invalid JSON request body.",
    });
  }

  return res.status(500).json({
    success: false,
    message:
      process.env.NODE_ENV === "production"
        ? "Internal server error."
        : error.message,
  });
});

// Start listening only after MongoDB connects successfully.
// If MongoDB fails, the process exits instead of running a broken API.

const startServer = async () => {
  try {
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

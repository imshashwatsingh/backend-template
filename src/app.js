import express from "express";
import cors from "cors";

import loggingMiddleware from "./common/middleware/logging.middleware.js";
import errorHandler from "./common/middleware/error.middleware.js";

import healthRoutes from "./modules/health/health.routes.js";
import authRoutes from "./modules/auth/auth.routes.js";
import exampleRoutes from "./modules/example/example.routes.js";

const app = express();

// Core body parsing
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// CORS configuration - allow configurable frontend origin(s) with credentials.
// Origins are supplied through CORS_ORIGINS (comma separated) so no
// environment-specific URL is hardcoded.
const allowedOrigins = (process.env.CORS_ORIGINS || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

const isAllowedOrigin = (origin) => {
  // Requests without an Origin (curl, server-to-server) are allowed.
  if (!origin) return true;
  return allowedOrigins.includes(origin);
};

const corsOptions = {
  origin: (origin, callback) => {
    if (isAllowedOrigin(origin)) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
};

app.use(cors(corsOptions));

// Express 5-compatible wildcard for CORS preflight
app.options("/{*splat}", cors(corsOptions));

// Request logging
app.use(loggingMiddleware);

// Root endpoint
app.get("/", (req, res) => {
  res.status(200).json({ success: true, message: "Welcome to the API" });
});

// Mount Routes
app.use("/health", healthRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/examples", exampleRoutes);

// Global Error Handler (Express 5) - must be registered last
app.use(errorHandler);

export default app;

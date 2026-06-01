import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import path from "path";
import { fileURLToPath } from "url";
import { errorHandler } from "./middleware/errorHandler.js";
import { errorResponse } from "./utils/apiResponse.js";

// Import Routes
import authRoutes from "./routes/authRoutes.js";
import resumeRoutes from "./routes/resumeRoutes.js";
import jobsRoutes from "./routes/jobsRoutes.js";
import atsRoutes from "./routes/atsRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import applicationRoutes from "./routes/applicationRoutes.js";
import analyticsRoutes from "./routes/analyticsRoutes.js";
import savedJobsRoutes from "./routes/savedJobsRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Security Middlewares
app.use(
  helmet({
    crossOriginResourcePolicy: false,
  })
);

// CORS Configuration
const allowedOrigin =
  process.env.FRONTEND_URL || "http://localhost:5173";

app.use(
  cors({
    origin: allowedOrigin,
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allowedHeaders: [
      "Content-Type",
      "Authorization",
      "X-Requested-With",
      "Accept",
    ],
  })
);

// Rate Limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  message:
    "Too many requests from this IP, please try again after 15 minutes",

  handler: (req, res, next, options) => {
    return errorResponse(res, options.message, {}, 429);
  },
});

app.use("/api", limiter);

// Request Parsing
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static Uploads Folder
app.use(
  "/uploads",
  express.static(path.join(__dirname, "../uploads"))
);

// ROOT ROUTE FIX
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "SmartJobs Backend API Running Successfully",
    database: "MySQL Connected",
  });
});

// FAVICON FIX
app.get("/favicon.ico", (req, res) => {
  res.status(204).end();
});

// Health Check API
app.get("/health", (req, res) => {
  res.status(200).json({
    status: "UP",
    timestamp: new Date(),
    uptime: process.uptime(),
  });
});

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/resume", resumeRoutes);
app.use("/api/jobs", jobsRoutes);
app.use("/api/ats", atsRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/applications", applicationRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/saved-jobs", savedJobsRoutes);
app.use("/api/notifications", notificationRoutes);

// Catch-All 404 Route
app.use((req, res, next) => {
  const error = new Error(
    `Cannot find endpoint '${req.method} ${req.originalUrl}'`
  );

  error.status = 404;

  next(error);
});

// Global Error Handler
app.use(errorHandler);

export default app;
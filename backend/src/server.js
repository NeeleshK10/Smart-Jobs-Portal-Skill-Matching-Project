import http from "http";
import app from "./app.js";
import { connectDB, sequelize } from "./config/db.js";
import { Server } from "socket.io";
import { setIoInstance } from "./services/socketService.js";
import dotenv from "dotenv";

// Import all models to register them with Sequelize before sync
import User from "./models/User.js";
import Resume from "./models/Resume.js";
import Job from "./models/Job.js";
import Application from "./models/Application.js";
import SavedJob from "./models/SavedJob.js";
import Notification from "./models/Notification.js";
import Skill from "./models/Skill.js";
import Company from "./models/Company.js";

dotenv.config();

const PORT = process.env.PORT || 5000;

// Create HTTP Server
const server = http.createServer(app);

// Initialize Socket.IO with CORS settings matching Express
const io = new Server(server, {
  cors: {
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    methods: ["GET", "POST"],
    credentials: true
  }
});

// Save global IO instance in Sockets Service
setIoInstance(io);

// Socket Connection Handling
io.on("connection", (socket) => {
  console.log(`[SOCKET] Client connected: ${socket.id}`);

  // Allow client to join their personal room based on their User ID
  socket.on("join", (userId) => {
    if (userId) {
      socket.join(userId.toString());
      console.log(`[SOCKET] User ${userId} joined their personal room`);
    }
  });

  socket.on("disconnect", () => {
    console.log(`[SOCKET] Client disconnected: ${socket.id}`);
  });
});

// Boot Server
const startServer = async () => {
  try {
    // 1. Connect to MySQL Database
    await connectDB();

    // 2. Sync database schema tables
    console.log("[DATABASE] Syncing database tables...");
    await sequelize.sync({ alter: true });
    console.log("[DATABASE] Database sync completed.");

    // 3. Start Listening
    server.listen(PORT, () => {
      console.log(`=============================================`);
      console.log(` SmartJobs Backend Server Booted Successfully `);
      console.log(` Running on port : ${PORT}                   `);
      console.log(` Node Environment: ${process.env.NODE_ENV || 'development'} `);
      console.log(`=============================================`);
    });
  } catch (error) {
    console.error("Critical: Failed to boot SmartJobs Backend Server", error);
    process.exit(1);
  }
};

startServer();

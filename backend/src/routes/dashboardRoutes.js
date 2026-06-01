import express from "express";
import { getDashboardStats, getDashboardAnalytics } from "../controllers/dashboardController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Retrieve summary stats cards
router.get("/stats", protect, getDashboardStats);

// Retrieve chart-ready performance analytics
router.get("/analytics", protect, getDashboardAnalytics);

export default router;

import express from "express";
import { getTrendingSkills, getTrendingJobs, getTrends } from "../controllers/analyticsController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Retrieve top tech skills based on job demands (public/protected)
router.get("/skills", getTrendingSkills);

// Retrieve top job openings by applications volume (public/protected)
router.get("/jobs", getTrendingJobs);

// Retrieve general market analytics (hiring growth, company rankings)
router.get("/trends", getTrends);

export default router;

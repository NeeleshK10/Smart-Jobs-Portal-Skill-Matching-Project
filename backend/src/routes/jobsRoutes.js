import express from "express";
import {
  getJobs,
  getJobById,
  createJob,
  updateJob,
  deleteJob,
  matchJobRequirements,
  getAIRecommendedJobs,
  getCompanies,
  getSkillSuggestions
} from "../controllers/jobsController.js";
import { protect, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

// Public / General Search APIs
router.get("/", getJobs);
router.get("/companies", getCompanies);
router.get("/skills", getSkillSuggestions);
router.post("/match", matchJobRequirements);

// AI Recommendation Endpoint (Protected for active user resume matching)
router.get("/recommended", protect, getAIRecommendedJobs);

// Single Job Details
router.get("/:id", getJobById);

// Recruiter/Admin Job management CRUD operations
router.post("/", protect, authorize("Recruiter", "Admin"), createJob);
router.put("/:id", protect, authorize("Recruiter", "Admin"), updateJob);
router.delete("/:id", protect, authorize("Recruiter", "Admin"), deleteJob);

export default router;

import express from "express";
import { applyJob, getApplications, updateApplicationStatus } from "../controllers/applicationController.js";
import { protect, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

// Apply for a job (Candidate/User)
router.post("/apply", protect, applyJob);

// Fetch application listing (Candidates get their own, recruiters/admins get list)
router.get("/", protect, getApplications);

// Update status (Recruiter/Admin only)
router.put("/:id", protect, authorize("Recruiter", "Admin"), updateApplicationStatus);

export default router;

import express from "express";
import { analyzeTextATS, getResumeATS } from "../controllers/atsController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Ad-hoc plain text scanning (Protected)
router.post("/analyze", protect, analyzeTextATS);

// Retrieve saved ATS audits (Protected)
router.get("/:resumeId", protect, getResumeATS);

export default router;

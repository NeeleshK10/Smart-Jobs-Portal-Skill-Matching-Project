import express from "express";
import { uploadResume, getResumeById, deleteResume } from "../controllers/resumeController.js";
import { protect } from "../middleware/authMiddleware.js";
import { uploadResumeFile } from "../middleware/uploadMiddleware.js";

const router = express.Router();

// Upload Resume Route (Protected + Multer Validation Middleware)
router.post("/upload", protect, uploadResumeFile, uploadResume);

// Retrieve Resume Metadata & ATS Audit Reports (Protected)
router.get("/:id", protect, getResumeById);

// Delete Resume (Protected)
router.delete("/:id", protect, deleteResume);

export default router;

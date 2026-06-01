import express from "express";
import { saveJob, deleteSavedJob, getSavedJobs } from "../controllers/savedJobsController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Save/bookmark a job
router.post("/", protect, saveJob);

// Retrieve all saved jobs
router.get("/", protect, getSavedJobs);

// Remove saved job (accepts SavedJob relationship ID or Job ID)
router.delete("/:id", protect, deleteSavedJob);

export default router;

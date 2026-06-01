import { Op } from "sequelize";
import SavedJob from "../models/SavedJob.js";
import Job from "../models/Job.js";
import Resume from "../models/Resume.js";
import { successResponse, errorResponse } from "../utils/apiResponse.js";
import { invalidateDashboardCache } from "./dashboardController.js";

/**
 * Bookmark/Save a job opening (Like interaction)
 */
export const saveJob = async (req, res, next) => {
  const { jobId, name, email, phone } = req.body;
  const userId = req.user.id;

  try {
    // 1. Verify job existence
    const job = await Job.findByPk(jobId);
    if (!job) {
      return errorResponse(res, "Job opening not found", {}, 404);
    }

    // 2. Check if already saved
    const existingSave = await SavedJob.findOne({ where: { userId, jobId } });
    if (existingSave) {
      return successResponse(res, "Job is already saved", existingSave.toObject(), 200);
    }

    // 3. Extract tracking candidate name, email, phone from request, session resume, or User model
    let candidateName = name;
    let candidateEmail = email;
    let candidatePhone = phone;

    if (!candidateName || !candidateEmail || !candidatePhone) {
      // Find latest uploaded resume to get extracted contact details
      const latestResume = await Resume.findOne({
        where: { userId },
        order: [["createdAt", "DESC"]]
      });
      if (latestResume) {
        candidateName = candidateName || latestResume.extractedName;
        candidateEmail = candidateEmail || latestResume.extractedEmail;
        candidatePhone = candidatePhone || latestResume.extractedPhone;
      }
    }

    // Secondary fallback
    if (!candidateName) candidateName = req.user.name;
    if (!candidateEmail) candidateEmail = req.user.email;

    // 4. Save job with tracking details
    const savedJob = await SavedJob.create({
      userId,
      jobId,
      name: candidateName,
      email: candidateEmail,
      phone: candidatePhone
    });

    // 5. Invalidate dashboard cache
    await invalidateDashboardCache(userId);

    return successResponse(res, "Job saved successfully", savedJob.toObject(), 201);
  } catch (error) {
    next(error);
  }
};

/**
 * Remove a saved job bookmark
 */
export const deleteSavedJob = async (req, res, next) => {
  const { id } = req.params;
  const userId = req.user.id;

  try {
    const isIdNumeric = !isNaN(Number(id));
    
    // Find by either the saved job relationship id or the raw jobId
    const queryConditions = [];
    if (isIdNumeric) {
      queryConditions.push({ id: Number(id) });
      queryConditions.push({ jobId: Number(id) });
    }

    if (queryConditions.length === 0) {
      return errorResponse(res, "Invalid ID provided", {}, 400);
    }

    const savedJob = await SavedJob.findOne({
      where: {
        userId,
        [Op.or]: queryConditions
      }
    });

    if (!savedJob) {
      return errorResponse(res, "Saved job record not found", {}, 404);
    }

    await savedJob.destroy();

    // Invalidate dashboard cache
    await invalidateDashboardCache(userId);

    return successResponse(res, "Saved job removed successfully", {}, 200);
  } catch (error) {
    next(error);
  }
};

/**
 * Retrieve all saved jobs for the logged in user
 */
export const getSavedJobs = async (req, res, next) => {
  const userId = req.user.id;

  try {
    const savedJobsRecords = await SavedJob.findAll({ 
      where: { userId },
      include: [{ model: Job, as: "jobIdPopulated" }],
      order: [["savedAt", "DESC"]] 
    });

    const savedJobs = savedJobsRecords.map(item => item.toObject());

    return successResponse(res, "Saved jobs retrieved successfully", { savedJobs }, 200);
  } catch (error) {
    next(error);
  }
};

import Resume from "../models/Resume.js";
import { successResponse, errorResponse } from "../utils/apiResponse.js";
import { extractProfile } from "../services/parsingService.js";
import { calculateAtsScore } from "../services/atsService.js";

/**
 * Conduct real-time, ad-hoc ATS audit on raw pasted text
 */
export const analyzeTextATS = async (req, res, next) => {
  const { text } = req.body;

  if (!text || text.trim().length < 50) {
    return errorResponse(res, "Pasted resume text must be at least 50 characters long.", {}, 400);
  }

  try {
    console.log(`[ATS ENGINE] Running ad-hoc text scan...`);
    const profile = await extractProfile(text);
    const atsReport = await calculateAtsScore(profile);

    return successResponse(res, "Ad-hoc ATS analysis complete", atsReport, 200);
  } catch (error) {
    next(error);
  }
};

/**
 * Retrieve the saved ATS report of an uploaded resume
 */
export const getResumeATS = async (req, res, next) => {
  const { resumeId } = req.params;

  try {
    const resume = await Resume.findById(resumeId);
    if (!resume) {
      return errorResponse(res, "Resume not found", {}, 404);
    }

    // Ownership check
    if (resume.userId.toString() !== req.user._id.toString() && req.user.role !== "Admin") {
      return errorResponse(res, "Access denied. You do not own this resume.", {}, 403);
    }

    return successResponse(
      res, 
      "ATS report retrieved successfully", 
      resume.atsReport || { score: 0, recommendations: ["No scan report available."] }, 
      200
    );
  } catch (error) {
    next(error);
  }
};

import Application from "../models/Application.js";
import Job from "../models/Job.js";
import User from "../models/User.js";
import Resume from "../models/Resume.js";
import Notification from "../models/Notification.js";
import { successResponse, errorResponse } from "../utils/apiResponse.js";
import { invalidateDashboardCache } from "./dashboardController.js";
import { sendApplicationStatusUpdate, sendRealtimeNotification } from "../services/socketService.js";
import { sendApplicationUpdateEmail } from "../services/emailService.js";

/**
 * Apply for a Job opening
 */
export const applyJob = async (req, res, next) => {
  const { jobId, name, email, phone } = req.body;
  const userId = req.user.id;

  try {
    // 1. Verify Job existence
    const job = await Job.findByPk(jobId);
    if (!job) {
      return errorResponse(res, "Job opening not found", {}, 404);
    }

    // 2. Check if already applied
    const existingApplication = await Application.findOne({ where: { userId, jobId } });
    if (existingApplication) {
      return errorResponse(res, "You have already applied for this job", {}, 400);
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

    // 4. Create Application
    const application = await Application.create({
      userId,
      jobId,
      status: "Applied",
      name: candidateName,
      email: candidateEmail,
      phone: candidatePhone
    });

    // 5. Invalidate dashboard cache
    await invalidateDashboardCache(userId);

    // 6. Create notification for candidate
    const notification = await Notification.create({
      userId,
      title: "Application Submitted! 💼",
      message: `You successfully applied for the position of "${job.title}" at "${job.company}".`,
      type: "ApplicationUpdate"
    });

    // Send real-time socket alert
    sendRealtimeNotification(userId, notification);

    // Populate Job details before responding
    await application.reload({
      include: [
        { model: Job, as: "jobIdPopulated", attributes: ["title", "company", "location", "salary", "type"] }
      ]
    });

    return successResponse(res, "Successfully applied for the job", application.toObject(), 201);
  } catch (error) {
    next(error);
  }
};

/**
 * Get applications (Users get their own; recruiters/admins can list all or filter by jobId)
 */
export const getApplications = async (req, res, next) => {
  const userId = req.user.id;
  const role = req.user.role;
  const { jobId } = req.query;

  try {
    const query = {};

    if (role === "User") {
      query.userId = userId;
    } else if (jobId) {
      query.jobId = jobId;
    }

    const apps = await Application.findAll({
      where: query,
      include: [
        { model: Job, as: "jobIdPopulated", attributes: ["title", "company", "location", "salary", "type", "skills"] },
        { model: User, as: "userIdPopulated", attributes: ["name", "email", "profileImage"] }
      ],
      order: [["appliedAt", "DESC"]]
    });

    const applications = apps.map(app => app.toObject());

    return successResponse(res, "Applications retrieved successfully", { applications }, 200);
  } catch (error) {
    next(error);
  }
};

/**
 * Update Job Application Status (Recruiter / Admin only)
 */
export const updateApplicationStatus = async (req, res, next) => {
  const { id } = req.params;
  const { status } = req.body;

  const validStatuses = ["Applied", "Shortlisted", "Interview", "Selected", "Rejected"];
  if (!validStatuses.includes(status)) {
    return errorResponse(res, `Invalid status. Must be one of: ${validStatuses.join(", ")}`, {}, 400);
  }

  try {
    const application = await Application.findByPk(id, {
      include: [
        { model: Job, as: "jobIdPopulated" },
        { model: User, as: "userIdPopulated" }
      ]
    });
      
    if (!application) {
      return errorResponse(res, "Application not found", {}, 404);
    }

    // Update status
    application.status = status;
    await application.save();

    const candidateId = application.userIdPopulated.id;
    const jobTitle = application.jobIdPopulated.title;
    const companyName = application.jobIdPopulated.company;

    // Invalidate candidate's dashboard cache
    await invalidateDashboardCache(candidateId);

    // Create Notification in DB
    const notification = await Notification.create({
      userId: candidateId,
      title: "Application Status Update! 📣",
      message: `Your application status for "${jobTitle}" at "${companyName}" has been updated to "${status}".`,
      type: "ApplicationUpdate"
    });

    // Send real-time socket events
    sendRealtimeNotification(candidateId, notification);
    sendApplicationStatusUpdate(candidateId, application.toObject());

    // Send status update email in background
    if (application.userIdPopulated.email) {
      sendApplicationUpdateEmail(
        application.userIdPopulated.email,
        application.userIdPopulated.name,
        jobTitle,
        companyName,
        status
      );
    }

    return successResponse(res, `Application status updated to '${status}' successfully`, { application: application.toObject() }, 200);
  } catch (error) {
    next(error);
  }
};

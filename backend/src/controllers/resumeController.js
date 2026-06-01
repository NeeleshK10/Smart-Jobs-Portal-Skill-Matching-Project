import fs from "fs";
import path from "path";
import Resume from "../models/Resume.js";
import User from "../models/User.js";
import Notification from "../models/Notification.js";
import Application from "../models/Application.js";
import SavedJob from "../models/SavedJob.js";
import { successResponse, errorResponse } from "../utils/apiResponse.js";
import cloudinary, { getCloudinaryStatus } from "../config/cloudinary.js";
import { parsePdf, parseDocx, extractProfile } from "../services/parsingService.js";
import { calculateAtsScore } from "../services/atsService.js";
import { sendAtsReportEmail } from "../services/emailService.js";
import { sendRealtimeNotification, sendDashboardStatsUpdate } from "../services/socketService.js";
import { addResumeJobToQueue } from "../queues/resumeQueue.js";
import { getRedisStatus } from "../config/redis.js";

/**
 * Handle resume uploads and trigger AI Parsing & ATS scoring pipeline
 */
export const uploadResume = async (req, res, next) => {
  if (!req.file) {
    return errorResponse(res, "Please select a PDF or DOCX resume to upload", {}, 400);
  }

  const localFilePath = req.file.path;
  const fileName = req.file.originalname;
  const fileType = req.file.mimetype;
  let resumeUrl = "";

  try {
    // 1. Determine storage service (Cloudinary or Local disk fallback)
    const isCloudinaryActive = getCloudinaryStatus();
    
    if (isCloudinaryActive) {
      console.log(`[STORAGE] Uploading resume to Cloudinary...`);
      const result = await cloudinary.uploader.upload(localFilePath, {
        folder: "smartjobs_resumes",
        resource_type: "raw"
      });
      resumeUrl = result.secure_url;
      fs.unlinkSync(localFilePath);
    } else {
      const host = req.get("host");
      const protocol = req.protocol;
      resumeUrl = `${protocol}://${host}/uploads/${req.file.filename}`;
      console.log(`[STORAGE] Resume saved locally at: ${localFilePath}`);
    }

    // 2. Create record in MySQL
    const newResume = await Resume.create({
      userId: req.user.id,
      resumeUrl,
      fileName,
      fileType,
      atsScore: 0
    });

    // 3. Determine parsing execution strategy: BullMQ (Redis) vs Synchronous API Thread
    const isRedisActive = getRedisStatus();
    
    if (isRedisActive) {
      console.log(`[QUEUE] Redis is online. Queueing Resume analysis job in BullMQ...`);
      await addResumeJobToQueue({
        resumeId: newResume.id,
        userId: req.user.id,
        filePath: isCloudinaryActive ? resumeUrl : localFilePath,
        isCloudUrl: isCloudinaryActive
      });

      return successResponse(res, "Resume uploaded successfully. Analyzing profile in background...", {
        resumeId: newResume.id,
        fileName: newResume.fileName,
        resumeUrl: newResume.resumeUrl,
        status: "scanning"
      }, 202);
    }

    // 4. Synchronous Processing Fallback (If Redis is offline)
    console.log(`[PIPELINE] Redis offline. Parsing resume synchronously on API thread...`);
    
    const buffer = isCloudinaryActive 
      ? null 
      : fs.readFileSync(localFilePath);
      
    let text = "";
    if (fileType === "application/pdf") {
      text = await parsePdf(buffer);
    } else {
      text = await parseDocx(buffer);
    }

    // Extract Profile (NLP/AI)
    const profile = await extractProfile(text);

    // Calculate ATS Score & Recommendations
    const atsReport = await calculateAtsScore(profile);

    // Save final audit details to Resume model
    newResume.extractedText = text;
    newResume.extractedSkills = profile.skills || [];
    newResume.education = profile.education || [];
    newResume.experience = profile.experience || [];
    newResume.extractedName  = profile.extractedName  || "";
    newResume.extractedEmail = profile.extractedEmail || "";
    newResume.extractedPhone = profile.extractedPhone || "";
    newResume.github         = profile.github   || "";
    newResume.linkedin       = profile.linkedin || "";
    newResume.projects       = profile.projects || [];
    newResume.certifications = profile.certifications || [];
    newResume.atsScore       = atsReport.atsScore;
    newResume.resumeScore    = atsReport.resumeScore;
    newResume.keywordScore   = atsReport.keywordScore;
    newResume.missingSkills  = atsReport.missingSkills || [];
    newResume.recommendations = atsReport.recommendations || [];
    newResume.atsReport      = atsReport;
    
    await newResume.save();

    // Trigger Real-time notifications and Dashboard stats sync in background
    triggerRealtimeNotifications(req.user, newResume, atsReport);

    return successResponse(res, "Resume uploaded and analyzed successfully", {
      resumeId: newResume.id,
      fileName: newResume.fileName,
      resumeUrl: newResume.resumeUrl,
      extractedName: newResume.extractedName,
      extractedEmail: newResume.extractedEmail,
      extractedPhone: newResume.extractedPhone,
      atsReport,
      status: "done"
    }, 211);

  } catch (error) {
    if (fs.existsSync(localFilePath) && getCloudinaryStatus()) {
      fs.unlinkSync(localFilePath);
    }
    next(error);
  }
};

/**
 * Background helper to trigger Socket alerts and save notifications
 */
export const triggerRealtimeNotifications = async (user, resume, atsReport) => {
  try {
    // 1. Create a notification in the database
    const notification = await Notification.create({
      userId: user.id,
      title: "Resume AI Analysis Complete! 📊",
      message: `Your resume has been parsed with an ATS Score of ${atsReport.atsScore}%. We found ${atsReport.extractedSkills.length} skills and recommended matching jobs.`,
      type: "ATSReport"
    });

    // 2. Emit Socket.IO event to user private room
    sendRealtimeNotification(user.id, notification);

    // 3. Emit updated stats to dashboard
    const applicationsCount = await Application.count({ where: { userId: user.id } });
    const savedJobsCount = await SavedJob.count({ where: { userId: user.id } });
    
    sendDashboardStatsUpdate(user.id, {
      applications: applicationsCount,
      savedJobs: savedJobsCount,
      profileViews: Math.floor(Math.random() * 30) + 15,
      atsScore: atsReport.atsScore
    });

    // 4. Send email in background
    sendAtsReportEmail(user.email, user.name, atsReport);

  } catch (err) {
    console.error("[BACKGROUND TRIGGERS ERROR] Failed to broadcast real-time events:", err);
  }
};

/**
 * Retrieve a specific Resume by ID
 */
export const getResumeById = async (req, res, next) => {
  const { id } = req.params;

  try {
    const resume = await Resume.findByPk(id);
    if (!resume) {
      return errorResponse(res, "Resume not found", {}, 404);
    }

    // Ensure the resume belongs to the requesting user or they are an admin
    if (resume.userId.toString() !== req.user.id.toString() && req.user.role !== "Admin") {
      return errorResponse(res, "Access denied. You do not own this document.", {}, 403);
    }

    return successResponse(res, "Resume retrieved successfully", { resume }, 200);
  } catch (error) {
    next(error);
  }
};

/**
 * Delete a Resume and its file
 */
export const deleteResume = async (req, res, next) => {
  const { id } = req.params;

  try {
    const resume = await Resume.findByPk(id);
    if (!resume) {
      return errorResponse(res, "Resume not found", {}, 404);
    }

    // Ownership check
    if (resume.userId.toString() !== req.user.id.toString() && req.user.role !== "Admin") {
      return errorResponse(res, "Access denied. You do not own this document.", {}, 403);
    }

    if (!getCloudinaryStatus()) {
      const filename = path.basename(resume.resumeUrl);
      const localFilePath = path.join(path.resolve(), "uploads", filename);
      if (fs.existsSync(localFilePath)) {
        fs.unlinkSync(localFilePath);
      }
    }

    await resume.destroy();
    return successResponse(res, "Resume deleted successfully", {}, 200);
  } catch (error) {
    next(error);
  }
};

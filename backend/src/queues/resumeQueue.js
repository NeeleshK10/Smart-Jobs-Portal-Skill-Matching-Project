import { Queue, Worker } from "bullmq";
import fs from "fs";
import mongoose from "mongoose";
import { getRawRedisClient, getRedisStatus } from "../config/redis.js";
import Resume from "../models/Resume.js";
import User from "../models/User.js";
import Notification from "../models/Notification.js";
import { parsePdf, parseDocx, extractProfile } from "../services/parsingService.js";
import { calculateAtsScore } from "../services/atsService.js";
import { sendAtsReportEmail } from "../services/emailService.js";
import { sendRealtimeNotification, sendDashboardStatsUpdate } from "../services/socketService.js";

const QUEUE_NAME = "resume-analysis";

// Lazily initialize the queue/worker once Redis becomes ready.
// If Redis never connects, the queue stays null and jobs are skipped gracefully.
let resumeQueueInstance = null;
const initQueue = () => {
  const client = getRawRedisClient();
  if (!client || resumeQueueInstance) return;
  resumeQueueInstance = new Queue(QUEUE_NAME, { connection: client });
  initWorker(client);
  console.log("[QUEUE] Resume analysis queue initialized with Redis.");
};
export const resumeQueue = new Proxy({}, {
  get: (_t, prop) => {
    initQueue();
    return resumeQueueInstance ? resumeQueueInstance[prop] : undefined;
  },
});

/**
 * Add a resume parsing task to the queue
 */
export const addResumeJobToQueue = async (data) => {
  initQueue();
  if (!resumeQueueInstance) {
    console.warn("[QUEUE] Redis is not active. Skipping background queue (job will be processed inline if needed).");
    return null;
  }
  return await resumeQueueInstance.add("analyze-resume", data, {
    attempts: 3,
    backoff: { type: "exponential", delay: 5000 },
  });
};

// Worker is created inside initWorker(), invoked when Redis becomes ready.
function initWorker(client) {

  const worker = new Worker(
    QUEUE_NAME,
    async (job) => {
      const { resumeId, userId, filePath, isCloudUrl } = job.data;
      console.log(`[WORKER] Started processing resume job: ${job.id} for user: ${userId}`);

      // 1. Fetch user and resume from database
      const user = await User.findById(userId);
      const resume = await Resume.findById(resumeId);

      if (!user || !resume) {
        throw new Error("User or Resume record not found. Aborting parsing job.");
      }

      // 2. Fetch/Read resume file buffer
      let buffer;
      if (isCloudUrl) {
        console.log(`[WORKER] Downloading resume from cloud URL: ${filePath}`);
        const response = await fetch(filePath);
        if (!response.ok) {
          throw new Error(`Failed to download resume from cloud storage: ${response.statusText}`);
        }
        const arrayBuffer = await response.arrayBuffer();
        buffer = Buffer.from(arrayBuffer);
      } else {
        console.log(`[WORKER] Reading local resume from disk: ${filePath}`);
        if (!fs.existsSync(filePath)) {
          throw new Error(`Local file not found at path: ${filePath}`);
        }
        buffer = fs.readFileSync(filePath);
      }

      // 3. Parse resume text
      let text = "";
      if (resume.fileType === "application/pdf") {
        text = await parsePdf(buffer);
      } else {
        text = await parseDocx(buffer);
      }

      // 4. Extract Profile (skills, education, experience) via NLP / AI
      console.log("[WORKER] Extracting profile using NLP / AI...");
      const profile = await extractProfile(text);

      // 5. Calculate ATS Score & recommendations
      console.log("[WORKER] Calculating ATS score...");
      const atsReport = await calculateAtsScore(profile);

      // 6. Save audit findings to Database
      resume.extractedText = text;
      resume.extractedSkills = profile.skills;
      resume.education = profile.education;
      resume.experience = profile.experience;
      resume.extractedName  = profile.extractedName  || "";
      resume.extractedEmail = profile.extractedEmail || "";
      resume.extractedPhone = profile.extractedPhone || "";
      resume.github         = profile.github   || "";
      resume.linkedin       = profile.linkedin || "";
      resume.projects       = profile.projects || [];
      resume.certifications = profile.certifications || [];
      resume.atsScore       = atsReport.atsScore;
      resume.resumeScore    = atsReport.resumeScore;
      resume.keywordScore   = atsReport.keywordScore;
      resume.missingSkills  = atsReport.missingSkills;
      resume.recommendations = atsReport.recommendations;
      resume.atsReport      = atsReport;
      await resume.save();

      // 7. Remove local temp file if it's a local storage upload
      if (!isCloudUrl && fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
        console.log(`[WORKER] Cleaned up local temporary file: ${filePath}`);
      }

      // 8. Trigger real-time notifications
      console.log("[WORKER] Broadcasting real-time updates...");
      const notification = await Notification.create({
        userId: user._id,
        title: "Resume AI Analysis Complete! 📊",
        message: `Your resume has been parsed with an ATS Score of ${atsReport.atsScore}%. We found ${atsReport.extractedSkills.length} skills and recommended matching jobs.`,
        type: "ATSReport"
      });

      sendRealtimeNotification(user._id, notification);

      const applicationsCount = await mongoose.model("Application").countDocuments({ userId: user._id });
      const savedJobsCount = await mongoose.model("SavedJob").countDocuments({ userId: user._id });

      sendDashboardStatsUpdate(user._id, {
        applications: applicationsCount,
        savedJobs: savedJobsCount,
        profileViews: Math.floor(Math.random() * 30) + 15,
        atsScore: atsReport.atsScore
      });

      // 9. Send report email
      await sendAtsReportEmail(user.email, user.name, atsReport);

      console.log(`[WORKER] Successfully finished resume parsing job: ${job.id}`);
      return { success: true };
    },
    {
      connection: client,
      concurrency: 2,
    }
  );

  worker.on("completed", (job) => {
    console.log(`[WORKER] Job ${job.id} completed successfully`);
  });

  worker.on("failed", (job, err) => {
    console.error(`[WORKER] Job ${job?.id} failed with error:`, err);
  });
}

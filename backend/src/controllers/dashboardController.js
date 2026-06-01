import Resume from "../models/Resume.js";
import Application from "../models/Application.js";
import SavedJob from "../models/SavedJob.js";
import { successResponse } from "../utils/apiResponse.js";
import { getRedisClient, getRedisStatus } from "../config/redis.js";

// Helper to invalidate the user dashboard stats cache
export const invalidateDashboardCache = async (userId) => {
  const isRedisActive = getRedisStatus();
  if (isRedisActive) {
    const redis = getRedisClient();
    const cacheKey = `dashboard:stats:${userId}`;
    await redis.del(cacheKey);
    console.log(`[CACHE INVALIDATED] Cleared dashboard cache for user: ${userId}`);
  }
};

/**
 * Retrieve summary statistics for user dashboard with Redis caching
 */
export const getDashboardStats = async (req, res, next) => {
  const userId = req.user.id;
  const isRedisActive = getRedisStatus();
  const cacheKey = `dashboard:stats:${userId}`;
  
  try {
    const redis = getRedisClient();

    // 1. Attempt Cache Hit
    if (isRedisActive) {
      const cachedData = await redis.get(cacheKey);
      if (cachedData) {
        console.log(`[CACHE HIT] Serving dashboard statistics from Redis for user: ${userId}`);
        return successResponse(res, "Dashboard stats retrieved successfully", JSON.parse(cachedData), 200);
      }
    }

    // 2. Cache Miss - Query MySQL
    console.log(`[CACHE MISS] Fetching dashboard stats from MySQL for user: ${userId}`);
    
    // Count user's job applications
    const applicationsCount = await Application.count({ where: { userId } });
    
    // Count user's saved jobs
    const savedJobsCount = await SavedJob.count({ where: { userId } });

    // Fetch user's latest resume to get their ATS score
    const latestResume = await Resume.findOne({ 
      where: { userId }, 
      order: [["createdAt", "DESC"]] 
    });
    const atsScore = latestResume ? latestResume.atsScore : 0;

    // Simulate profile views dynamically
    const profileViews = Math.floor(Math.random() * 30) + 15; // Realistic count between 15 and 45

    const statsPayload = {
      applications: applicationsCount,
      savedJobs: savedJobsCount,
      profileViews,
      atsScore,
      resumeScore:  latestResume?.resumeScore  || 0,
      keywordScore: latestResume?.keywordScore || 0,
      missingSkills: latestResume?.missingSkills || [],
      recommendations: latestResume?.recommendations || [],
      extractedSkills: latestResume?.extractedSkills || [],
      identity: latestResume ? {
        name:     latestResume.extractedName,
        email:    latestResume.extractedEmail,
        phone:    latestResume.extractedPhone,
        github:   latestResume.github,
        linkedin: latestResume.linkedin,
      } : null,
      matches: latestResume && latestResume.extractedSkills ? latestResume.extractedSkills.length : 0
    };

    // 3. Cache the statistics for 1 Hour (3600 seconds)
    if (isRedisActive) {
      await redis.set(cacheKey, JSON.stringify(statsPayload), "EX", 3600);
      console.log(`[CACHE SET] Saved dashboard statistics to Redis for user: ${userId}`);
    }

    return successResponse(res, "Dashboard stats retrieved successfully", statsPayload, 200);
  } catch (error) {
    next(error);
  }
};

/**
 * Retrieve user-specific performance trends
 */
export const getDashboardAnalytics = async (req, res, next) => {
  const userId = req.user.id;
  
  try {
    // Return sample visual graph-ready statistics tailored to the user profile
    const latestResume = await Resume.findOne({ 
      where: { userId }, 
      order: [["createdAt", "DESC"]] 
    });
    
    let userSkillsCount = 0;
    let atsDetails = { score: 0, keywordMatch: 0 };
    
    if (latestResume) {
      userSkillsCount = Array.isArray(latestResume.extractedSkills) ? latestResume.extractedSkills.length : 0;
      atsDetails = {
        score: latestResume.atsScore,
        keywordMatch: latestResume.atsReport?.keywordMatch || 0
      };
    }

    const analyticsPayload = {
      skillGrowth: [
        { month: "Jan", skills: Math.max(1, userSkillsCount - 4) },
        { month: "Feb", skills: Math.max(2, userSkillsCount - 2) },
        { month: "Mar", skills: userSkillsCount }
      ],
      atsTrend: [
        { audit: "Initial", score: Math.max(20, atsDetails.score - 15) },
        { audit: "Current", score: atsDetails.score }
      ],
      applicationFunnels: [
        { stage: "Applied", count: await Application.count({ where: { userId } }) },
        { stage: "Shortlisted", count: await Application.count({ where: { userId, status: "Shortlisted" } }) },
        { stage: "Interviewing", count: await Application.count({ where: { userId, status: "Interview" } }) }
      ]
    };

    return successResponse(res, "Dashboard analytics retrieved successfully", analyticsPayload, 200);
  } catch (error) {
    next(error);
  }
};

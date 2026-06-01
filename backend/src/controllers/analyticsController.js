import Job from "../models/Job.js";
import Application from "../models/Application.js";
import SavedJob from "../models/SavedJob.js";
import { successResponse } from "../utils/apiResponse.js";
import { getRedisClient, getRedisStatus } from "../config/redis.js";
import { sequelize } from "../config/db.js";

/**
 * Retrieve high-demand skills aggregated from current Job openings
 */
export const getTrendingSkills = async (req, res, next) => {
  const isRedisActive = getRedisStatus();
  const cacheKey = "analytics:skills";

  try {
    const redis = getRedisClient();

    // 1. Try cache hit
    if (isRedisActive) {
      const cachedData = await redis.get(cacheKey);
      if (cachedData) {
        console.log("[CACHE HIT] Serving trending skills from Redis");
        return successResponse(res, "Trending skills retrieved successfully", JSON.parse(cachedData), 200);
      }
    }

    // 2. Query and aggregate in JavaScript for maximum compatibility
    console.log("[CACHE MISS] Aggregating trending skills from MySQL");
    const jobs = await Job.findAll({ attributes: ["skills"] });
    
    const skillCounts = {};
    for (const job of jobs) {
      const skillsList = job.skills || [];
      for (const skill of skillsList) {
        if (!skill) continue;
        const cleanSkill = skill.trim();
        const lowerSkill = cleanSkill.toLowerCase();
        if (skillCounts[lowerSkill]) {
          skillCounts[lowerSkill].count += 1;
        } else {
          skillCounts[lowerSkill] = { name: cleanSkill, count: 1 };
        }
      }
    }

    const aggregatedSkills = Object.values(skillCounts)
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    // Handle empty data scenario fallback
    const skillsPayload = aggregatedSkills.length > 0 
      ? aggregatedSkills 
      : [
          { name: "React", count: 12 },
          { name: "Node.js", count: 10 },
          { name: "TypeScript", count: 8 },
          { name: "Python", count: 7 },
          { name: "Docker", count: 6 },
          { name: "AWS", count: 5 }
        ];

    // 3. Save cache for 4 Hours (14400 seconds)
    if (isRedisActive) {
      await redis.set(cacheKey, JSON.stringify(skillsPayload), "EX", 14400);
    }

    return successResponse(res, "Trending skills retrieved successfully", skillsPayload, 200);
  } catch (error) {
    next(error);
  }
};

/**
 * Retrieve trending jobs based on Application volumes
 */
export const getTrendingJobs = async (req, res, next) => {
  const isRedisActive = getRedisStatus();
  const cacheKey = "analytics:jobs";

  try {
    const redis = getRedisClient();

    if (isRedisActive) {
      const cachedData = await redis.get(cacheKey);
      if (cachedData) {
        console.log("[CACHE HIT] Serving trending jobs from Redis");
        return successResponse(res, "Trending jobs retrieved successfully", JSON.parse(cachedData), 200);
      }
    }

    console.log("[CACHE MISS] Aggregating trending jobs from MySQL");
    
    // Group applications by jobId to count application volumes
    const trendingJobsAgg = await Application.findAll({
      attributes: [
        "jobId",
        [sequelize.fn("COUNT", sequelize.col("Application.id")), "applicationsCount"]
      ],
      group: ["jobId"],
      order: [[sequelize.literal("applicationsCount"), "DESC"]],
      limit: 5,
      include: [{ model: Job, as: "jobIdPopulated", attributes: ["title", "company", "location"] }]
    });

    const mappedJobs = trendingJobsAgg.map(item => {
      const details = item.jobIdPopulated || {};
      return {
        id: item.jobId,
        title: details.title || "Job Title",
        company: details.company || "Company",
        location: details.location || "Location",
        applications: parseInt(item.get("applicationsCount") || 0)
      };
    });

    // Fallback static mock data if there are no applications yet
    let jobsPayload = mappedJobs;
    if (mappedJobs.length === 0) {
      const sampleJobs = await Job.findAll({ limit: 5 });
      jobsPayload = sampleJobs.map((job, idx) => ({
        id: job.id,
        title: job.title,
        company: job.company,
        location: job.location,
        applications: 12 - idx * 2
      }));
    }

    if (isRedisActive) {
      await redis.set(cacheKey, JSON.stringify(jobsPayload), "EX", 3600);
    }

    return successResponse(res, "Trending jobs retrieved successfully", jobsPayload, 200);
  } catch (error) {
    next(error);
  }
};

/**
 * Retrieve global market trends (category demand growth and hiring rate)
 */
export const getTrends = async (req, res, next) => {
  const isRedisActive = getRedisStatus();
  const cacheKey = "analytics:trends";

  try {
    const redis = getRedisClient();

    if (isRedisActive) {
      const cachedData = await redis.get(cacheKey);
      if (cachedData) {
        console.log("[CACHE HIT] Serving global trends from Redis");
        return successResponse(res, "Hiring trends retrieved successfully", JSON.parse(cachedData), 200);
      }
    }

    console.log("[CACHE MISS] Aggregating category trends from MySQL");

    // 1. Count total jobs by Category
    const categoryDistribution = await Job.findAll({
      attributes: [
        "category",
        [sequelize.fn("COUNT", sequelize.col("id")), "count"]
      ],
      group: ["category"],
      order: [[sequelize.literal("count"), "DESC"]],
      raw: true
    });

    // 2. Most applied companies
    const mostAppliedAgg = await Application.findAll({
      attributes: [
        [sequelize.col("jobIdPopulated.company"), "company"],
        [sequelize.fn("COUNT", sequelize.col("Application.id")), "count"]
      ],
      include: [{ model: Job, as: "jobIdPopulated", attributes: [] }],
      group: [sequelize.col("jobIdPopulated.company")],
      order: [[sequelize.literal("count"), "DESC"]],
      limit: 5,
      raw: true
    });

    // Format results to match MongoDB response structure
    const finalCategoryDist = categoryDistribution.length > 0
      ? categoryDistribution.map(item => ({ category: item.category || "Other", count: parseInt(item.count) }))
      : [
          { category: "Engineering", count: 18 },
          { category: "Design", count: 8 },
          { category: "Product Management", count: 5 },
          { category: "Marketing", count: 3 }
        ];

    const finalAppliedCompanies = mostAppliedAgg.length > 0
      ? mostAppliedAgg.map(item => ({ company: item.company || "Unknown", applications: parseInt(item.count) }))
      : [
          { company: "Google", applications: 25 },
          { company: "Meta", applications: 18 },
          { company: "Microsoft", applications: 15 },
          { company: "Netflix", applications: 12 },
          { company: "Stripe", applications: 10 }
        ];

    const trendsPayload = {
      categories: finalCategoryDist,
      companies: finalAppliedCompanies,
      monthlyPostings: [
        { month: "Jan", postings: 10 },
        { month: "Feb", postings: 15 },
        { month: "Mar", postings: 24 },
        { month: "Apr", postings: 32 },
        { month: "May", postings: 45 }
      ]
    };

    if (isRedisActive) {
      await redis.set(cacheKey, JSON.stringify(trendsPayload), "EX", 14400); // 4 Hours cache
    }

    return successResponse(res, "Hiring trends retrieved successfully", trendsPayload, 200);
  } catch (error) {
    next(error);
  }
};

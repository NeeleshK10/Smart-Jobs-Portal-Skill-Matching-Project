import { Op } from "sequelize";
import Job from "../models/Job.js";
import Company from "../models/Company.js";
import Skill from "../models/Skill.js";
import Resume from "../models/Resume.js";
import { successResponse, errorResponse } from "../utils/apiResponse.js";
import { getRecommendedJobs, calculateMatchScore } from "../services/aiService.js";

/**
 * Get all jobs with advanced filtering, fuzzy search, sorting, and pagination
 */
export const getJobs = async (req, res, next) => {
  const {
    q,
    location,
    company,
    category,
    skills,
    type,
    experience,
    sort = "newest",
    page = 1,
    limit = 12
  } = req.query;

  try {
    const query = {};

    // 1. Fuzzy Text Search
    if (q) {
      query[Op.or] = [
        { title: { [Op.like]: `%${q}%` } },
        { company: { [Op.like]: `%${q}%` } },
        { description: { [Op.like]: `%${q}%` } },
        { category: { [Op.like]: `%${q}%` } },
        { location: { [Op.like]: `%${q}%` } }
      ];
    }

    // 2. Strict / Regex Filter mapping
    if (location) {
      query.location = { [Op.like]: `%${location}%` };
    }
    if (company) {
      query.company = { [Op.like]: `%${company}%` };
    }
    if (category) {
      query.category = { [Op.like]: `%${category}%` };
    }
    if (type) {
      query.type = type;
    }
    if (experience) {
      query.experienceRequired = { [Op.like]: `%${experience}%` };
    }
    
    // Skill filters
    if (skills) {
      const skillsList = Array.isArray(skills) 
        ? skills 
        : skills.split(",").map((s) => s.trim());
        
      if (skillsList.length > 0) {
        // Since skills is a JSON array column, check if it contains any of the skills
        const skillConditions = skillsList.map(skill => ({
          skills: { [Op.like]: `%${skill}%` }
        }));
        if (query[Op.or]) {
          // If we already have OR conditions (e.g. from q search), combine them with AND
          query[Op.and] = [
            { [Op.or]: query[Op.or] },
            { [Op.or]: skillConditions }
          ];
          delete query[Op.or];
        } else {
          query[Op.or] = skillConditions;
        }
      }
    }

    // Calculate Pagination parameters
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    // Define Sorting strategy
    let sortStrategy = [["createdAt", "DESC"]]; // default newest
    
    if (sort === "oldest") {
      sortStrategy = [["createdAt", "ASC"]];
    }

    // Fetch jobs and count
    const { rows: jobs, count: totalJobs } = await Job.findAndCountAll({
      where: query,
      order: sortStrategy,
      offset: skip,
      limit: limitNum
    });

    return successResponse(res, "Jobs list retrieved successfully", {
      jobs,
      pagination: {
        totalItems: totalJobs,
        currentPage: pageNum,
        totalPages: Math.ceil(totalJobs / limitNum),
        limit: limitNum
      }
    }, 200);
  } catch (error) {
    next(error);
  }
};

/**
 * Retrieve a specific job by ID
 */
export const getJobById = async (req, res, next) => {
  const { id } = req.params;

  try {
    const job = await Job.findByPk(id);
    if (!job) {
      return errorResponse(res, "Job opening not found", {}, 404);
    }
    return successResponse(res, "Job retrieved successfully", { job }, 200);
  } catch (error) {
    next(error);
  }
};

/**
 * Create a new job opening (restricted to Recruiter/Admin)
 */
export const createJob = async (req, res, next) => {
  const { title, company, location, type, salary, skills, description, category, experienceRequired } = req.body;

  try {
    const newJob = await Job.create({
      title,
      company,
      location,
      type: type || "Full-time",
      salary,
      skills: Array.isArray(skills) ? skills : [skills],
      description,
      category,
      experienceRequired
    });

    // Update Company's openJobs counter in background
    const companyRecord = await Company.findOne({ where: { name: { [Op.like]: `${company}` } } });
    if (companyRecord) {
      await companyRecord.increment("openJobs", { by: 1 });
    }

    return successResponse(res, "Job opening published successfully", { job: newJob }, 211);
  } catch (error) {
    next(error);
  }
};

/**
 * Update an existing job opening
 */
export const updateJob = async (req, res, next) => {
  const { id } = req.params;

  try {
    const job = await Job.findByPk(id);
    if (!job) {
      return errorResponse(res, "Job opening not found", {}, 404);
    }

    await job.update(req.body);

    return successResponse(res, "Job updated successfully", { job }, 200);
  } catch (error) {
    next(error);
  }
};

/**
 * Remove a job opening
 */
export const deleteJob = async (req, res, next) => {
  const { id } = req.params;

  try {
    const job = await Job.findByPk(id);
    if (!job) {
      return errorResponse(res, "Job opening not found", {}, 404);
    }

    const companyName = job.company;
    await job.destroy();

    // Decrement Company's openJobs counter in background
    const companyRecord = await Company.findOne({ where: { name: { [Op.like]: `${companyName}` } } });
    if (companyRecord) {
      await companyRecord.decrement("openJobs", { by: 1 });
    }

    return successResponse(res, "Job opening deleted successfully", {}, 200);
  } catch (error) {
    next(error);
  }
};

/**
 * Match a specific candidate skills array with a specific job requirements list
 */
export const matchJobRequirements = async (req, res) => {
  const { userSkills = [], jobSkills = [] } = req.body;
  const matchResult = calculateMatchScore(userSkills, jobSkills);
  return successResponse(res, "Job skills match calculation complete", matchResult, 200);
};

/**
 * Get customized AI job recommendations for the logged-in candidate
 */
export const getAIRecommendedJobs = async (req, res, next) => {
  try {
    // 1. Fetch user's latest uploaded resume
    const userResume = await Resume.findOne({ 
      where: { userId: req.user.id },
      order: [["createdAt", "DESC"]] 
    });
    
    if (!userResume || !userResume.extractedSkills || userResume.extractedSkills.length === 0) {
      // If no resume, retrieve random high demand jobs
      const jobs = await Job.findAll({ limit: 6 });
      const randomRecommendations = jobs.map((job) => ({
        job,
        matched: [],
        pct: Math.floor(Math.random() * 25) + 30
      }));
      return successResponse(res, "No resume found. Showing generalized roles.", {
        recommendations: randomRecommendations
      }, 200);
    }

    // 2. Perform semantic skill matching via AI Recommendation service
    const recommendations = await getRecommendedJobs(userResume.extractedSkills, 6);
    return successResponse(res, "AI job recommendations generated successfully", {
      recommendations
    }, 200);
  } catch (error) {
    next(error);
  }
};

/**
 * Search and list all hiring companies
 */
export const getCompanies = async (req, res, next) => {
  const { q, type } = req.query;

  try {
    const filter = {};
    if (q) {
      filter.name = { [Op.like]: `%${q}%` };
    }
    if (type) {
      filter.type = type;
    }

    const companies = await Company.findAll({ 
      where: filter,
      order: [["name", "ASC"]] 
    });
    return successResponse(res, "Companies list retrieved successfully", { companies }, 200);
  } catch (error) {
    next(error);
  }
};

/**
 * Search and suggest skill keywords for auto-complete
 */
export const getSkillSuggestions = async (req, res, next) => {
  const { q } = req.query;

  try {
    const filter = {};
    if (q) {
      filter.name = { [Op.like]: `%${q}%` };
    }

    const skills = await Skill.findAll({ 
      where: filter,
      limit: 10 
    });
    return successResponse(res, "Skill suggestions retrieved successfully", { skills }, 200);
  } catch (error) {
    next(error);
  }
};

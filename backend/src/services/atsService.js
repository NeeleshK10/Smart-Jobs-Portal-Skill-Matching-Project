import Skill from "../models/Skill.js";

/**
 * Perform exhaustive ATS Audit on extracted Resume profile
 * @param {object} profile Parsed resume profile containing skills and raw text
 * @returns {object} Full ATS report matching the frontend's expected format
 */
export const calculateAtsScore = async (profile) => {
  const { skills, rawText } = profile;
  const lowerText = (rawText || "").toLowerCase();
  const certifications = profile.certifications || [];
  const projects = profile.projects || [];
  const github = profile.github || "";
  const linkedin = profile.linkedin || "";
  const hasMetrics = /\b\d{1,3}\s*%|\b\d+\s*(users|customers|projects|hours|requests|ms|qps)\b|increased|reduced|improved|optimized/i.test(rawText || "");

  // 1. Keyword check (structural sections)
  const structuralSections = [
    { key: "experience", label: "Experience" },
    { key: "education", label: "Education" },
    { key: "skills", label: "Skills" },
    { key: "projects", label: "Projects" },
    { key: "summary", label: "Summary" },
    { key: "achievements", label: "Achievements" },
    { key: "certifications", label: "Certifications" }
  ];
  
  const matchedSections = structuralSections.filter((sec) => lowerText.includes(sec.key));
  const keywordMatch = Math.round((matchedSections.length / structuralSections.length) * 100);

  // 2. Skill scores and missing industry standard skills
  // Let's identify the highest demand tech skills
  const dbTechSkills = await Skill.find({ category: "Technical" })
    .sort({ demand: -1 })
    .limit(10);
  
  const techSkillNames = dbTechSkills.map((s) => s.name);
  const userSkillsLower = skills.map((s) => s.toLowerCase());

  // Find high-demand skills the user is missing
  const missingSkills = techSkillNames.filter(
    (s) => !userSkillsLower.includes(s.toLowerCase())
  ).slice(0, 5);

  // 3. Length score (resume structure)
  // Standard resumes are 1500 to 4000 characters
  const lengthScore = Math.min(40, Math.round(rawText.length / 80));
  const skillScore = Math.min(40, skills.length * 4);
  const sectionScore = Math.round(keywordMatch * 0.2);

  // Base score + components
  const score = Math.max(20, Math.min(98, lengthScore + skillScore + sectionScore));

  // Determine Quality
  const quality = score >= 75 ? "Good" : score >= 55 ? "Average" : "Bad";
  const atsFriendly = score >= 65 && matchedSections.length >= 4;

  // 4. Generate structured recommendations — driven by ACTUAL resume content
  const recommendations = [];
  if (skills.length < 8) {
    recommendations.push("Add more relevant technical skills — aim for 10+ industry-standard tools.");
  }
  if (missingSkills.length) {
    recommendations.push(`Include in-demand skills like ${missingSkills.slice(0, 3).join(", ")}.`);
  }
  if (!lowerText.includes("experience")) {
    recommendations.push("Add a clear Experience section with role impact and responsibilities.");
  }
  if (projects.length === 0 && !lowerText.includes("project")) {
    recommendations.push("Showcase 2–3 standout Projects with stack and outcomes.");
  }
  if (!lowerText.includes("summary") && !lowerText.includes("objective")) {
    recommendations.push("Add a 2–3 line professional Summary at the top.");
  }
  if (certifications.length === 0 && !lowerText.includes("certification")) {
    recommendations.push("Add certifications to improve resume credibility.");
  }
  if (!hasMetrics) {
    recommendations.push("Include quantifiable achievements using metrics and numbers.");
  }
  if (!github)   recommendations.push("Add your GitHub profile to showcase code.");
  if (!linkedin) recommendations.push("Add a LinkedIn URL so recruiters can verify your profile.");
  if (rawText.length < 1500) {
    recommendations.push("Resume is too short — elaborate on projects, roles, and achievements.");
  }
  if (rawText.length > 6000) {
    recommendations.push("Resume is too long — aim for a concise 1–2 page document.");
  }
  if (recommendations.length === 0) {
    recommendations.push("Strong resume! Tailor keyword density per job description for the final boost.");
  }

  // Composite resume score (different signals than ATS so values diverge per resume)
  const identityBonus = (github ? 4 : 0) + (linkedin ? 4 : 0) + (profile.extractedEmail ? 2 : 0) + (profile.extractedPhone ? 2 : 0);
  const certBonus = Math.min(10, certifications.length * 4);
  const projectBonus = Math.min(15, projects.length * 5);
  const metricsBonus = hasMetrics ? 8 : 0;
  const resumeScore = Math.max(25, Math.min(98,
    Math.round(score * 0.55 + skillScore * 0.6 + identityBonus + certBonus + projectBonus + metricsBonus)
  ));

  const keywordScore = Math.max(10, Math.min(99,
    Math.round(keywordMatch * 0.6 + (skills.length / Math.max(8, skills.length + missingSkills.length)) * 40)
  ));

  // Deduce feedback summary
  let feedback;
  if (quality === "Good") {
    feedback = "Excellent structure and keyword coverage. Highly ATS-friendly with strong skill alignment.";
  } else if (quality === "Average") {
    feedback = "Solid foundation. Sharpen impact statements and add missing core keywords to lift your score.";
  } else {
    feedback = "Resume needs structural work. Add core sections, specify technical stacks, and quantify achievements.";
  }

  return {
    score,
    quality,
    ats: atsFriendly,
    atsScore: Math.max(30, score - 5),
    resumeScore,
    keywordScore,
    extractedSkills: skills.slice(0, 18),
    missingSkills,
    recommendations,
    keywordMatch,
    feedback
  };
};

/**
 * Compare Resume against a SPECIFIC Job Profile (Optional endpoint feature)
 * @param {Array<string>} userSkills
 * @param {Array<string>} jobSkills
 * @returns {object} ATS Job alignment statistics
 */
export const compareResumeWithJob = (userSkills, jobSkills) => {
  const userLower = userSkills.map((s) => s.toLowerCase());
  const jobLower = jobSkills.map((s) => s.toLowerCase());

  const matched = jobSkills.filter((s) => userLower.includes(s.toLowerCase()));
  const missing = jobSkills.filter((s) => !userLower.includes(s.toLowerCase()));
  
  const matchPercentage = jobSkills.length > 0 
    ? Math.round((matched.length / jobSkills.length) * 100)
    : 0;

  return {
    matchPercentage,
    matchedSkills: matched,
    missingSkills: missing
  };
};

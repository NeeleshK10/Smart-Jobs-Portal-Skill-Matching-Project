import pdfParse from "pdf-parse";
import mammoth from "mammoth";
import openai, { getOpenAIStatus } from "../config/openai.js";
import Skill from "../models/Skill.js";
import { extractIdentity } from "./identityService.js";

// Helper to clean extracted text (preserves newlines so identity/section
// extraction can still rely on line boundaries)
export const cleanText = (text) => {
  if (!text) return "";
  return text
    .replace(/[^\x20-\x7E\n\r]/g, "")   // strip non-printable but keep newlines
    .replace(/[ \t]+/g, " ")            // collapse runs of spaces/tabs only
    .replace(/\n{3,}/g, "\n\n")         // cap blank lines
    .trim();
};

/**
 * Parses a PDF buffer into raw text
 * @param {Buffer} buffer File Buffer
 * @returns {Promise<string>} Parsed Text
 */
export const parsePdf = async (buffer) => {
  try {
    const data = await pdfParse(buffer);
    return cleanText(data.text);
  } catch (error) {
    throw new Error(`PDF Parsing Failed: ${error.message}`);
  }
};

/**
 * Parses a DOCX buffer into raw text
 * @param {Buffer} buffer File Buffer
 * @returns {Promise<string>} Parsed Text
 */
export const parseDocx = async (buffer) => {
  try {
    const result = await mammoth.extractRawText({ buffer });
    return cleanText(result.value);
  } catch (error) {
    throw new Error(`DOCX Parsing Failed: ${error.message}`);
  }
};

/**
 * Rule-based local NLP extraction fallback if OpenAI API key is not present
 * @param {string} text Raw resume text
 * @returns {Promise<object>} Structured profile
 */
const localNlpExtractor = async (text) => {
  const lowerText = text.toLowerCase();
  
  // 1. Fetch skills from database to search in text
  const dbSkills = await Skill.find({}, "name category");
  const extractedSkills = [];
  
  for (const s of dbSkills) {
    // Escape special regex chars like ++, .js
    const escaped = s.name.replace(/[-\/\\^$*+?.()|[\]{}]/g, "\\$&");
    // Ensure word boundaries unless it's C++ or C# or .js
    let regexStr = `\\b${escaped}\\b`;
    if (s.name.includes("+") || s.name.includes("#") || s.name.startsWith(".")) {
      regexStr = escaped;
    }
    const regex = new RegExp(regexStr, "i");
    if (regex.test(lowerText)) {
      extractedSkills.push(s.name);
    }
  }

  // 2. Local fallback sections parsing
  const education = [];
  const experience = [];

  // Simple heuristics for education
  const degreeKeywords = ["b.tech", "btech", "mca", "bca", "m.tech", "b.sc", "bsc", "bba", "mba", "phd", "bachelor", "master"];
  for (const dk of degreeKeywords) {
    if (lowerText.includes(dk)) {
      education.push({
        degree: dk.toUpperCase(),
        school: text.match(new RegExp(`(?:at|from)\\s+([A-Za-z0-9\\s,]{5,40})`, "i"))?.[1]?.trim() || "University Listed on Resume",
        year: text.match(/\b(19|20)\d{2}\b/)?.[0] || "N/A"
      });
      break; // Only capture primary degree in local fallback
    }
  }
  if (education.length === 0) {
    education.push({ degree: "Graduate Degree", school: "Institution Listed on Resume", year: "N/A" });
  }

  // Simple heuristics for experience
  const expMatch = text.match(/(\d+)\+?\s*years?\s+experience/i) || text.match(/experience\s*:\s*(\d+)\+?\s*years/i);
  const years = expMatch ? parseInt(expMatch[1]) : 2; // Default to 2 years

  experience.push({
    title: text.match(/(?:developer|engineer|manager|executive|analyst)\b/i)?.[0] || "Professional Role",
    company: "Organization Listed on Resume",
    duration: `${years} Years`,
    description: "Detailed work experience parsed from resume"
  });

  return {
    skills: extractedSkills.slice(0, 18),
    education,
    experience,
    ...extractIdentity(text),
    rawText: text
  };
};

/**
 * Main Profile Extraction Pipeline (AI/NLP or Local fallback)
 * @param {string} text Raw cleaned resume text
 * @returns {Promise<object>} Extracted profile details
 */
export const extractProfile = async (text) => {
  const isAiActive = getOpenAIStatus();
  
  if (!isAiActive) {
    return localNlpExtractor(text);
  }

  try {
    const prompt = `
      You are a professional resume parser NLP model. Extract key profile details from the following resume text.
      Return the output as a valid, single JSON object containing:
      1. "skills" (array of strings: technical and soft skills)
      2. "education" (array of objects: each has "degree", "school", "year")
      3. "experience" (array of objects: each has "title", "company", "duration", "description")
      
      Format rules:
      - Clean the output from markdown wrappers like \`\`\`json. Return pure JSON.
      - Ensure strings are properly escaped.
      - If certain fields are not clear, make a smart deduction.

      Resume Text:
      ${text.slice(0, 6000)}
    `;

    const response = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.1,
    });

    let rawJson = response.choices[0].message.content.trim();
    
    // Safety check to remove any markdown tags
    if (rawJson.startsWith("```")) {
      rawJson = rawJson.replace(/^```json\s*/i, "").replace(/```$/, "");
    }

    const parsedData = JSON.parse(rawJson);
    return {
      skills: parsedData.skills || [],
      education: parsedData.education || [],
      experience: parsedData.experience || [],
      ...extractIdentity(text),
      rawText: text
    };
  } catch (error) {
    console.error("[AI PARSING ERROR] OpenAI failed, falling back to local NLP.", error);
    return localNlpExtractor(text);
  }
};

/**
 * Identity & content extraction from raw resume text.
 * Pure regex / heuristic — runs without any external API.
 *
 * Extracts: name, email, phone, github, linkedin, certifications, projects.
 */

const EMAIL_RE = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/;
const PHONE_RE = /(\+?\d{1,3}[\s-]?)?(\(?\d{3,4}\)?[\s-]?)?\d{3,4}[\s-]?\d{3,4}/;
const GITHUB_RE = /(?:https?:\/\/)?(?:www\.)?github\.com\/[A-Za-z0-9_-]+\/?/i;
const LINKEDIN_RE = /(?:https?:\/\/)?(?:www\.)?linkedin\.com\/(?:in|pub)\/[A-Za-z0-9_-]+\/?/i;
const URL_RE = /https?:\/\/\S+/i;

const NON_NAME_HINTS = [
  "resume", "curriculum", "vitae", "cv", "profile", "summary",
  "objective", "contact", "email", "phone", "linkedin", "github",
  "address", "portfolio"
];

/**
 * Heuristic: the candidate name is usually one of the first non-empty lines,
 * 2–4 words, alphabetic, title-cased, and does not contain section keywords.
 */
function extractName(rawText) {
  if (!rawText) return "";
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .slice(0, 15);

  for (const line of lines) {
    const lower = line.toLowerCase();
    if (NON_NAME_HINTS.some((h) => lower.includes(h))) continue;
    if (EMAIL_RE.test(line) || URL_RE.test(line)) continue;
    if (/\d/.test(line)) continue;

    // collapse multiple spaces, strip punctuation
    const cleaned = line.replace(/[|•·,]/g, " ").replace(/\s+/g, " ").trim();
    const words = cleaned.split(" ").filter(Boolean);
    if (words.length < 2 || words.length > 5) continue;

    const allLetters = words.every((w) => /^[A-Za-z'.-]{1,25}$/.test(w));
    if (!allLetters) continue;

    const titled = words.every((w) => /^[A-Z]/.test(w) || w.length <= 2);
    if (!titled) continue;

    return words
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
      .join(" ");
  }
  return "";
}

function extractEmail(text)    { return (text.match(EMAIL_RE)    || [""])[0]; }
function extractGithub(text)   { const m = text.match(GITHUB_RE);   return m ? m[0] : ""; }
function extractLinkedin(text) { const m = text.match(LINKEDIN_RE); return m ? m[0] : ""; }

function extractPhone(text) {
  // Find a number-rich candidate with 10+ digits (international or local)
  const candidates = text.match(/[+()\d][()\d\s-]{8,}\d/g) || [];
  for (const c of candidates) {
    const digits = c.replace(/\D/g, "");
    if (digits.length >= 10 && digits.length <= 15) return c.trim();
  }
  return "";
}

/**
 * Pull a section out of the resume body by header keyword.
 */
function getSection(text, headers) {
  const re = new RegExp(
    `(?:^|\\n)\\s*(?:${headers.join("|")})\\s*[:\\n]([\\s\\S]*?)(?=\\n\\s*(?:experience|education|projects?|certifications?|skills|summary|objective|achievements?|awards?|languages?|interests?|contact)\\b|$)`,
    "i"
  );
  const m = text.match(re);
  return m ? m[1].trim() : "";
}

function extractCertifications(text) {
  const section = getSection(text, ["certifications?", "licenses?"]);
  if (!section) return [];
  return section
    .split(/\r?\n|•|·|\u2022/)
    .map((s) => s.trim())
    .filter((s) => s.length > 3 && s.length < 160)
    .slice(0, 10);
}

function extractProjects(text) {
  const section = getSection(text, ["projects?", "personal projects?", "academic projects?"]);
  if (!section) return [];

  // Split on bullets or blank lines
  const chunks = section
    .split(/\r?\n(?=[A-Z•·\-\u2022])|\n{2,}/)
    .map((c) => c.trim())
    .filter((c) => c.length > 8)
    .slice(0, 6);

  return chunks.map((c) => {
    const firstLine = c.split(/\r?\n/)[0].replace(/^[-•·\u2022\s]+/, "").trim();
    const name = firstLine.split(/[:\-–|]/)[0].trim().slice(0, 80);
    return { name: name || "Project", description: c.slice(0, 400), stack: [] };
  });
}

export function extractIdentity(rawText) {
  const text = rawText || "";
  return {
    extractedName:  extractName(text),
    extractedEmail: extractEmail(text),
    extractedPhone: extractPhone(text),
    github:         extractGithub(text),
    linkedin:       extractLinkedin(text),
    certifications: extractCertifications(text),
    projects:       extractProjects(text),
  };
}

export default { extractIdentity };

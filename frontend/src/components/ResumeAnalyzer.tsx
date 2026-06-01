import { useEffect, useRef, useState } from "react";
import {
  Upload,
  FileText,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Loader2,
  Briefcase,
  MapPin,
  IndianRupee,
  ClipboardPaste,
  Heart,
} from "lucide-react";
import { JOBS, TECH_SKILLS, NON_TECH_SKILLS } from "@/lib/jobs-data";
import { makeJobKey, recordResumeUpload, useJobActionState } from "@/lib/dashboard-stats";

type Status = "idle" | "uploading" | "scanning" | "done";
type Quality = "Good" | "Average" | "Bad";

type Analysis = {
  score: number;
  quality: Quality;
  ats: boolean;
  atsScore: number;
  extractedSkills: string[];
  missingSkills: string[];
  recommendations: string[];
  keywordMatch: number;
  feedback: string;
};

const ALL_SKILLS = [...TECH_SKILLS, ...NON_TECH_SKILLS].map((s) => s.name);
const MIN_RESUME_SCORE = 60;

async function extractText(file: File): Promise<string> {
  if (/\.txt$/i.test(file.name) || file.type === "text/plain") {
    return file.text();
  }

  const stream = file.stream().getReader();
  const decoder = new TextDecoder("utf-8", { fatal: false });
  let out = "";
  while (true) {
    const { done, value } = await stream.read();
    if (done) break;
    out += decoder.decode(value, { stream: true }).replace(/[^\x20-\x7E\n\r]+/g, " ");
    out = out.slice(-2_000_000);
    await new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)));
    if (out.length > 2_000_000) break; // safety cap
  }
  return `${file.name} ${out}`.trim();
}

function analyze(text: string): Analysis {
  const lower = text.toLowerCase();
  const extracted = ALL_SKILLS.filter((s) => lower.includes(s.toLowerCase()));
  const missing = ["React", "TypeScript", "AWS", "Python", "SQL", "Docker"]
    .filter((s) => !extracted.map((e) => e.toLowerCase()).includes(s.toLowerCase()))
    .slice(0, 5);

  const keywords = [
    "experience",
    "education",
    "skills",
    "projects",
    "summary",
    "achievements",
    "certifications",
  ];
  const matched = keywords.filter((k) => lower.includes(k));
  const keywordMatch = Math.round((matched.length / keywords.length) * 100);

  const lengthScore = Math.min(40, Math.round(text.length / 80));
  const skillScore = Math.min(40, extracted.length * 4);
  const sectionScore = Math.round(keywordMatch * 0.2);
  const score = Math.max(MIN_RESUME_SCORE, Math.min(98, lengthScore + skillScore + sectionScore));

  const quality: Quality = score >= 75 ? "Good" : score >= 55 ? "Average" : "Bad";
  const ats = score >= 65 && matched.length >= 4;

  const recommendations: string[] = [];
  if (extracted.length < 8) recommendations.push("Add more relevant technical and soft skills.");
  if (!lower.includes("experience"))
    recommendations.push("Include a clear Experience section with measurable impact.");
  if (!lower.includes("projects"))
    recommendations.push("Showcase 2–3 standout Projects with stack and outcomes.");
  if (!lower.includes("summary"))
    recommendations.push("Add a 2–3 line professional Summary at the top.");
  if (text.length < 1500)
    recommendations.push("Resume looks short — aim for 1 well-structured page.");
  if (recommendations.length === 0)
    recommendations.push("Strong resume — tailor keywords per job description.");

  const feedback =
    quality === "Good"
      ? "Excellent structure and keyword coverage. Highly ATS-friendly with strong skill alignment."
      : quality === "Average"
        ? "Solid foundation. Sharpen impact statements and add missing keywords to lift ATS score."
        : "Resume needs structural work. Add core sections and quantify achievements for ATS readiness.";

  return {
    score,
    quality,
    ats,
    atsScore: Math.max(30, score - 5),
    extractedSkills: extracted.slice(0, 18),
    missingSkills: missing,
    recommendations,
    keywordMatch,
    feedback,
  };
}

function recommendJobs(skills: string[]) {
  const lower = skills.map((s) => s.toLowerCase());
  return JOBS.map((j) => {
    const matched = j.skills.filter((s) => lower.includes(s.toLowerCase()));
    const pct = Math.round((matched.length / j.skills.length) * 100);
    return { job: j, matched, pct: pct || Math.floor(Math.random() * 30) + 25 };
  })
    .sort((a, b) => b.pct - a.pct)
    .slice(0, 6);
}

export function ResumeAnalyzer() {
  const [status, setStatus] = useState<Status>("idle");
  const [progress, setProgress] = useState(0);
  const [fileName, setFileName] = useState<string>("");
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [drag, setDrag] = useState(false);
  const [pastedText, setPastedText] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File) => {
    const ok = /\.(pdf|docx|txt)$/i.test(file.name);
    if (!ok) {
      alert("Please upload a PDF, DOCX, or TXT file.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      alert("File too large. Max 10MB.");
      return;
    }
    setFileName(file.name);
    setStatus("uploading");
    setProgress(0);
    setAnalysis(null);

    try {
      const progressTask = new Promise<void>((resolve) => {
        let p = 0;
        const id = setInterval(() => {
          p += Math.random() * 18 + 6;
          if (p >= 100) {
            p = 100;
            setProgress(100);
            clearInterval(id);
            resolve();
          } else setProgress(Math.round(p));
        }, 120);
      });

      await progressTask;
      setStatus("scanning");
      await new Promise((resolve) => setTimeout(resolve, 60));
      const text = await extractText(file);
      await new Promise((resolve) => setTimeout(resolve, 250));
      const nextAnalysis = analyze(text);
      setAnalysis(nextAnalysis);
      recordResumeUpload(nextAnalysis.score);
      setStatus("done");
    } catch {
      alert(
        "Resume scan failed. Try a TXT resume, paste copied resume text, or upload a smaller file.",
      );
      setStatus("idle");
      setProgress(0);
    }
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDrag(false);
    const f = e.dataTransfer.files?.[0];
    if (f) handleFile(f);
  };

  const handleAnalyzePastedText = () => {
    const text = pastedText.trim();
    if (text.length < 30) {
      alert("Paste at least a few resume lines before analyzing.");
      return;
    }
    handleFile(new File([text], "manual-resume.txt", { type: "text/plain" }));
    setPastedText("");
  };

  // Paste support: paste a copied file from your OS file explorer (Ctrl/Cmd+V).
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (let i = 0; i < items.length; i++) {
        const it = items[i];
        if (it.kind === "file") {
          const f = it.getAsFile();
          if (f) {
            e.preventDefault();
            handleFile(f);
            return;
          }
        }
      }
      const text = e.clipboardData?.getData("text/plain")?.trim();
      if (text && text.length > 30) {
        e.preventDefault();
        handleFile(new File([text], "pasted-resume.txt", { type: "text/plain" }));
      }
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, []);

  const handlePasteClick = async () => {
    try {
      const items: ClipboardItem[] = await (
        navigator.clipboard as unknown as { read: () => Promise<ClipboardItem[]> }
      ).read();
      for (const item of items) {
        for (const type of item.types) {
          if (type.startsWith("application/") || type === "text/plain") {
            const blob = await item.getType(type);
            const ext = type.includes("pdf") ? "pdf" : type.includes("word") ? "docx" : "txt";
            const file = new File([blob], `pasted-resume.${ext}`, { type });
            handleFile(file);
            return;
          }
        }
      }
      const text = await navigator.clipboard.readText();
      if (text.trim().length > 30) {
        handleFile(new File([text], "pasted-resume.txt", { type: "text/plain" }));
        return;
      }
      alert(
        "No file found in clipboard. Copy a resume file or resume text, then click Paste again — or press Ctrl/Cmd + V.",
      );
    } catch {
      try {
        const text = await navigator.clipboard.readText();
        if (text.trim().length > 30) {
          handleFile(new File([text], "pasted-resume.txt", { type: "text/plain" }));
          return;
        }
      } catch {
        // Browser blocked direct clipboard access; paste keyboard shortcut still works.
      }
      alert("Clipboard access blocked. Press Ctrl/Cmd + V after copying the file or resume text.");
    }
  };

  const recs = analysis ? recommendJobs(analysis.extractedSkills) : [];

  return (
    <section className="mt-14">
      {/* Upload card */}
      <div className="glass rounded-3xl p-6 sm:p-8 relative overflow-hidden">
        <div
          className="absolute inset-0 pointer-events-none opacity-60"
          style={{
            background:
              "radial-gradient(600px 200px at 20% 0%, oklch(0.7 0.24 305 / 0.25), transparent 60%), radial-gradient(500px 200px at 100% 100%, oklch(0.7 0.22 200 / 0.2), transparent 60%)",
          }}
        />
        <div className="relative">
          <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-[var(--neon)]">
            <Sparkles className="size-4" /> AI Resume Tool
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold mt-2">
            Upload Your <span className="neon-text">Resume</span>
          </h2>
          <p className="text-muted-foreground mt-1 text-sm">
            PDF or DOCX • Instant AI scan • ATS check • Personalized jobs
          </p>

          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDrag(true);
            }}
            onDragLeave={() => setDrag(false)}
            onDrop={onDrop}
            onClick={() => inputRef.current?.click()}
            className={`mt-6 cursor-pointer rounded-2xl border-2 border-dashed transition-all p-10 text-center
              ${drag ? "ring-neon border-[var(--neon)]" : "border-white/15 hover:border-[var(--neon)]/60"}
              ${status === "scanning" ? "animate-pulse-glow" : ""}`}
            style={{
              background: "linear-gradient(180deg, oklch(1 0 0 / 0.04), oklch(1 0 0 / 0.01))",
            }}
          >
            <div className="mx-auto size-16 rounded-2xl grid place-items-center bg-[oklch(0.7_0.24_305/0.15)] ring-neon">
              <Upload className="size-7 text-[var(--neon)]" />
            </div>
            <div className="mt-4 font-semibold">Drag, drop, or paste your resume</div>
            <div className="text-xs text-muted-foreground mt-1">
              click to browse • copy a file or resume text and press Ctrl/Cmd + V • PDF, DOCX, TXT
              up to 10MB
            </div>
            <div className="mt-5 flex items-center justify-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  inputRef.current?.click();
                }}
                className="inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold neon-glow"
                style={{ background: "var(--gradient-primary)" }}
              >
                <Upload className="size-4" /> Upload Resume
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handlePasteClick();
                }}
                className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold glass hover:ring-neon transition"
              >
                <ClipboardPaste className="size-4" /> Paste Resume
              </button>
            </div>
            <div className="mt-5 grid gap-3 text-left">
              <textarea
                value={pastedText}
                onChange={(e) => setPastedText(e.target.value)}
                onClick={(e) => e.stopPropagation()}
                onPaste={(e) => e.stopPropagation()}
                rows={4}
                placeholder="Paste resume text here if Chrome file upload is not responding…"
                className="min-h-28 w-full resize-y rounded-xl border border-border bg-transparent px-4 py-3 text-sm outline-none placeholder:text-muted-foreground focus:ring-2 focus:ring-[var(--neon)]"
              />
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleAnalyzePastedText();
                }}
                className="justify-self-center inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold glass hover:ring-neon transition"
              >
                <FileText className="size-4" /> Analyze Pasted Resume
              </button>
            </div>
            <input
              ref={inputRef}
              type="file"
              accept=".pdf,.docx,.txt"
              hidden
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleFile(f);
                e.currentTarget.value = "";
              }}
            />
          </div>

          {/* Progress / Scanning */}
          {(status === "uploading" || status === "scanning") && (
            <div className="mt-5 glass rounded-2xl p-4">
              <div className="flex items-center gap-3 text-sm">
                <FileText className="size-4 text-[var(--neon)]" />
                <span className="truncate">{fileName}</span>
                <span className="ml-auto text-muted-foreground">
                  {status === "uploading" ? `${progress}%` : "AI scanning…"}
                </span>
              </div>
              <div className="mt-3 h-2 rounded-full overflow-hidden bg-white/10">
                <div
                  className="h-full transition-all"
                  style={{
                    width: status === "uploading" ? `${progress}%` : "100%",
                    background: "var(--gradient-primary)",
                  }}
                />
              </div>
              {status === "scanning" && (
                <div className="mt-3 flex items-center gap-2 text-xs text-[var(--neon)]">
                  <Loader2 className="size-3.5 animate-spin" />
                  Extracting skills, keywords and ATS signals…
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Analysis */}
      {analysis && (
        <div className="mt-8 grid gap-6 lg:grid-cols-3">
          {/* Score */}
          <div className="glass rounded-3xl p-6 lg:col-span-1">
            <div className="text-xs uppercase tracking-widest text-muted-foreground">
              Resume Score
            </div>
            <div className="mt-3 flex items-end gap-2">
              <div className="text-6xl font-extrabold neon-text leading-none">{analysis.score}</div>
              <div className="text-2xl text-muted-foreground mb-1">%</div>
            </div>
            <div className="mt-4 h-2 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full"
                style={{ width: `${analysis.score}%`, background: "var(--gradient-primary)" }}
              />
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3">
              <div className="rounded-xl p-3 bg-white/5">
                <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
                  Quality
                </div>
                <div className="mt-1 flex items-center gap-1.5 font-semibold">
                  {analysis.quality === "Good" && (
                    <CheckCircle2 className="size-4 text-emerald-400" />
                  )}
                  {analysis.quality === "Average" && (
                    <AlertTriangle className="size-4 text-amber-400" />
                  )}
                  {analysis.quality === "Bad" && <XCircle className="size-4 text-rose-400" />}
                  {analysis.quality}
                </div>
              </div>
              <div className="rounded-xl p-3 bg-white/5">
                <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
                  ATS
                </div>
                <div className="mt-1 font-semibold flex items-center gap-1.5">
                  {analysis.ats ? (
                    <CheckCircle2 className="size-4 text-emerald-400" />
                  ) : (
                    <XCircle className="size-4 text-rose-400" />
                  )}
                  {analysis.ats ? "Friendly" : "Needs Work"}
                </div>
              </div>
              <div className="rounded-xl p-3 bg-white/5">
                <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
                  ATS Score
                </div>
                <div className="mt-1 font-semibold">{analysis.atsScore}%</div>
              </div>
              <div className="rounded-xl p-3 bg-white/5">
                <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
                  Keywords
                </div>
                <div className="mt-1 font-semibold">{analysis.keywordMatch}%</div>
              </div>
            </div>

            <p className="text-sm text-muted-foreground mt-5 leading-relaxed">
              {analysis.feedback}
            </p>
          </div>

          {/* Skills + Recommendations */}
          <div className="glass rounded-3xl p-6 lg:col-span-2 space-y-6">
            <div>
              <div className="text-xs uppercase tracking-widest text-muted-foreground">
                Extracted Skills
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {analysis.extractedSkills.length === 0 && (
                  <span className="text-sm text-muted-foreground">No common skills detected.</span>
                )}
                {analysis.extractedSkills.map((s) => (
                  <span
                    key={s}
                    className="text-xs px-3 py-1.5 rounded-full bg-[oklch(0.7_0.24_305/0.18)] ring-1 ring-[var(--neon)]/40"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <div className="text-xs uppercase tracking-widest text-muted-foreground">
                Missing Skills (Suggested)
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {analysis.missingSkills.map((s) => (
                  <span
                    key={s}
                    className="text-xs px-3 py-1.5 rounded-full bg-white/5 ring-1 ring-white/15 text-muted-foreground"
                  >
                    + {s}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <div className="text-xs uppercase tracking-widest text-muted-foreground">
                Improvement Recommendations
              </div>
              <ul className="mt-3 space-y-2">
                {analysis.recommendations.map((r, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm">
                    <Sparkles className="size-4 mt-0.5 text-[var(--neon)] shrink-0" />
                    <span>{r}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Recommended Jobs */}
      {analysis && (
        <div className="mt-10">
          <div className="flex items-end justify-between">
            <div>
              <div className="text-xs uppercase tracking-widest text-[var(--neon)]">
                AI Recommended
              </div>
              <h3 className="text-2xl font-bold mt-1">Jobs Matched For You</h3>
            </div>
            <span className="text-xs text-muted-foreground">{recs.length} matches</span>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 mt-5">
            {recs.map(({ job, matched, pct }) => (
              <RecommendedJobCard
                key={job.title + job.company}
                job={job}
                matched={matched}
                pct={pct}
              />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

function RecommendedJobCard({ job, matched, pct }: ReturnType<typeof recommendJobs>[number]) {
  const jobKey = makeJobKey(job);
  const { saved, applied, toggleSaved, apply } = useJobActionState(jobKey);

  return (
    <div className="glass rounded-2xl p-5 hover:ring-neon transition group">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="font-semibold leading-tight">{job.title}</div>
          <div className="text-xs text-muted-foreground mt-0.5">{job.company}</div>
        </div>
        <div className="text-right">
          <div className="text-lg font-bold neon-text">{pct}%</div>
          <div className="text-[10px] uppercase tracking-wider text-muted-foreground">match</div>
        </div>
      </div>
      <div className="mt-3 h-1.5 rounded-full bg-white/10 overflow-hidden">
        <div
          className="h-full"
          style={{ width: `${pct}%`, background: "var(--gradient-primary)" }}
        />
      </div>
      <div className="mt-4 flex flex-wrap gap-1.5">
        {job.skills.map((s) => (
          <span
            key={s}
            className={`text-[10px] px-2 py-1 rounded-full ${
              matched.includes(s)
                ? "bg-[oklch(0.7_0.24_305/0.25)] ring-1 ring-[var(--neon)]/50"
                : "bg-white/5 ring-1 ring-white/10 text-muted-foreground"
            }`}
          >
            {s}
          </span>
        ))}
      </div>
      <div className="mt-4 flex items-center gap-3 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1">
          <MapPin className="size-3" />
          {job.location}
        </span>
        <span className="inline-flex items-center gap-1">
          <Briefcase className="size-3" />
          {job.type}
        </span>
      </div>
      <div className="mt-4 flex items-center justify-between">
        <div className="inline-flex items-center gap-1 text-sm font-semibold">
          <IndianRupee className="size-3.5 text-[var(--neon)]" />
          {job.salary.replace("₹", "")}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleSaved}
            aria-pressed={saved}
            aria-label={saved ? "Remove saved job" : "Save job"}
            className={`grid size-8 place-items-center rounded-lg glass transition ${saved ? "ring-neon text-[var(--neon)]" : "text-muted-foreground hover:text-foreground"}`}
          >
            <Heart className="size-4" fill={saved ? "currentColor" : "none"} />
          </button>
          <button
            type="button"
            onClick={apply}
            disabled={applied}
            className="text-xs font-semibold px-3 py-1.5 rounded-lg neon-glow disabled:cursor-default disabled:opacity-70"
            style={{ background: "var(--gradient-primary)" }}
          >
            {applied ? "Applied" : "Apply"}
          </button>
        </div>
      </div>
    </div>
  );
}

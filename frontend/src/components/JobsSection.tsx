import { useMemo, useState } from "react";
import {
  IT_COMPANIES,
  NON_IT_COMPANIES,
  TECH_SKILLS,
  NON_TECH_SKILLS,
  TECH_CATEGORIES,
  NON_TECH_CATEGORIES,
  LOCATIONS,
  JOBS,
  type Company,
  type Skill,
  type Job,
} from "@/lib/jobs-data";
import {
  Search,
  MapPin,
  Sparkles,
  Briefcase,
  Building2,
  Cpu,
  Layers,
  ChevronDown,
  X,
  ArrowRight,
  Zap,
  Heart,
} from "lucide-react";
import { CompanyIcon, SkillIcon } from "@/lib/jobs-icons";
import { makeJobKey, useJobActionState } from "@/lib/dashboard-stats";

type Tab = "all" | "it" | "non-it" | "tech-skills" | "soft-skills" | "jobs";

export function JobsSection() {
  const [query, setQuery] = useState("");
  const [activeDropdown, setActiveDropdown] = useState<"cats" | "locs" | null>(null);
  const openCats = activeDropdown === "cats";
  const openLocs = activeDropdown === "locs";
  const [category, setCategory] = useState<string | null>(null);
  const [location, setLocation] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>("all");

  const q = query.trim().toLowerCase();

  const filteredIT = useMemo(() => filterCompanies(IT_COMPANIES, q, location), [q, location]);
  const filteredNonIT = useMemo(
    () => filterCompanies(NON_IT_COMPANIES, q, location),
    [q, location],
  );
  const filteredTech = useMemo(() => filterSkills(TECH_SKILLS, q, category), [q, category]);
  const filteredSoft = useMemo(() => filterSkills(NON_TECH_SKILLS, q, category), [q, category]);
  const filteredJobs = useMemo(
    () =>
      JOBS.filter(
        (j) =>
          (!q ||
            j.title.toLowerCase().includes(q) ||
            j.company.toLowerCase().includes(q) ||
            j.location.toLowerCase().includes(q) ||
            j.skills.some((s) => s.toLowerCase().includes(q))) &&
          (!location || j.location === location),
      ),
    [q, location],
  );

  const suggestions = useMemo(() => {
    if (!q) return [];
    const s: { label: string; kind: string }[] = [];
    [...IT_COMPANIES, ...NON_IT_COMPANIES].forEach((c) => {
      if (c.name.toLowerCase().includes(q)) s.push({ label: c.name, kind: "Company" });
    });
    [...TECH_SKILLS, ...NON_TECH_SKILLS].forEach((sk) => {
      if (sk.name.toLowerCase().includes(q)) s.push({ label: sk.name, kind: "Skill" });
    });
    LOCATIONS.forEach((l) => {
      if (l.toLowerCase().includes(q)) s.push({ label: l, kind: "Location" });
    });
    JOBS.forEach((j) => {
      if (j.title.toLowerCase().includes(q)) s.push({ label: j.title, kind: "Role" });
    });
    return s.slice(0, 6);
  }, [q]);

  const tabs: { id: Tab; label: string; count: number; icon: React.ReactNode }[] = [
    {
      id: "all",
      label: "All",
      count: filteredJobs.length + filteredIT.length + filteredNonIT.length,
      icon: <Sparkles className="size-4" />,
    },
    {
      id: "jobs",
      label: "Jobs",
      count: filteredJobs.length,
      icon: <Briefcase className="size-4" />,
    },
    { id: "it", label: "IT Companies", count: filteredIT.length, icon: <Cpu className="size-4" /> },
    {
      id: "non-it",
      label: "Non-IT",
      count: filteredNonIT.length,
      icon: <Building2 className="size-4" />,
    },
    {
      id: "tech-skills",
      label: "Tech Skills",
      count: filteredTech.length,
      icon: <Zap className="size-4" />,
    },
    {
      id: "soft-skills",
      label: "Soft Skills",
      count: filteredSoft.length,
      icon: <Layers className="size-4" />,
    },
  ];

  return (
    <section className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      {/* Hero */}
      <div className="text-center mb-10">
        <div className="inline-flex items-center gap-2 glass rounded-full px-4 py-1.5 text-xs text-muted-foreground mb-5">
          <Sparkles className="size-3.5 text-[var(--neon)]" /> AI-Powered Job Discovery
        </div>
        <h1 className="text-4xl sm:text-6xl font-bold tracking-tight">
          Find your next role on <span className="neon-text">SmartJobs</span>
        </h1>
        <p className="mt-4 text-muted-foreground max-w-2xl mx-auto">
          Search across thousands of IT & Non-IT companies, skills, locations and roles — all
          reimagined for the AI era.
        </p>
      </div>

      {/* Search bar */}
      <div className="glass-strong neon-glow rounded-2xl p-3 sm:p-4 flex flex-col md:flex-row gap-3 items-stretch md:items-center relative z-[9999]">
        <div className="flex-1 flex items-center gap-3 px-3">
          <Search className="size-5 text-[var(--neon)]" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search companies, skills, roles, locations…"
            className="w-full bg-transparent outline-none text-base placeholder:text-muted-foreground py-3"
          />
          {query && (
            <button
              onClick={() => setQuery("")}
              className="text-muted-foreground hover:text-foreground"
            >
              <X className="size-4" />
            </button>
          )}
        </div>

        <Dropdown
          open={openCats}
          onToggle={() => setActiveDropdown(openCats ? null : "cats")}
          label={category ?? "All Categories"}
          icon={<Layers className="size-4" />}
          active={!!category}
          onClear={() => setCategory(null)}
        >
          <DropdownSection title="Technical">
            {TECH_CATEGORIES.map((c) => (
              <DropdownItem
                key={c}
                onClick={() => {
                  setCategory(c);
                  setActiveDropdown(null);
                }}
                active={category === c}
              >
                {c}
              </DropdownItem>
            ))}
          </DropdownSection>
          <DropdownSection title="Non-Technical">
            {NON_TECH_CATEGORIES.map((c) => (
              <DropdownItem
                key={c}
                onClick={() => {
                  setCategory(c);
                  setActiveDropdown(null);
                }}
                active={category === c}
              >
                {c}
              </DropdownItem>
            ))}
          </DropdownSection>
        </Dropdown>

        <Dropdown
          open={openLocs}
          onToggle={() => setActiveDropdown(openLocs ? null : "locs")}
          label={location ?? "All Locations"}
          icon={<MapPin className="size-4" />}
          active={!!location}
          onClear={() => setLocation(null)}
        >
          <div className="grid grid-cols-2 gap-1 p-2">
            {LOCATIONS.map((l) => (
              <DropdownItem
                key={l}
                onClick={() => {
                  setLocation(l);
                  setActiveDropdown(null);
                }}
                active={location === l}
              >
                {l}
              </DropdownItem>
            ))}
          </div>
        </Dropdown>

        <button
          className="rounded-xl px-6 py-3 font-semibold text-primary-foreground transition-all hover:scale-[1.02] active:scale-[0.98]"
          style={{ background: "var(--gradient-primary)", boxShadow: "var(--glow-primary)" }}
        >
          Search
        </button>

        {/* Autocomplete */}
        {suggestions.length > 0 && (
          <div className="absolute left-0 right-0 top-[calc(100%+0.5rem)] z-30 glass-strong rounded-2xl p-2 shadow-2xl">
            {suggestions.map((s, i) => (
              <button
                key={i}
                onClick={() => setQuery(s.label)}
                className="w-full flex items-center justify-between text-left px-3 py-2 rounded-lg hover:bg-white/5 transition"
              >
                <span className="flex items-center gap-2">
                  <Sparkles className="size-3.5 text-[var(--neon)]" />
                  <span>{s.label}</span>
                </span>
                <span className="text-xs text-muted-foreground">{s.kind}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Active filter chips */}
      {(category || location) && (
        <div className="flex flex-wrap gap-2 mt-4">
          {category && <Chip onClear={() => setCategory(null)}>Category: {category}</Chip>}
          {location && <Chip onClear={() => setLocation(null)}>Location: {location}</Chip>}
        </div>
      )}

      {/* Tabs */}
      <div className="mt-10 flex gap-2 overflow-x-auto scrollbar-thin pb-2">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`shrink-0 flex items-center gap-2 px-4 py-2 rounded-full text-sm transition-all glass ${
              tab === t.id
                ? "ring-neon text-foreground"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {t.icon}
            {t.label}
            <span className="text-xs px-1.5 py-0.5 rounded-full bg-white/10">{t.count}</span>
          </button>
        ))}
      </div>

      {/* Results */}
      <div className="mt-16 space-y-14 relative z-0">
        {(tab === "all" || tab === "jobs") && (
          <Block title="Latest Jobs" subtitle={`${filteredJobs.length} roles match your filters`}>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredJobs.map((j) => (
                <JobCard key={makeJobKey(j)} job={j} />
              ))}
              {filteredJobs.length === 0 && <Empty />}
            </div>
          </Block>
        )}
        {(tab === "all" || tab === "it") && (
          <Block title="IT Companies (A–Z)" subtitle={`${filteredIT.length} companies hiring now`}>
            <CompanyGrid companies={filteredIT} />
          </Block>
        )}
        {(tab === "all" || tab === "non-it") && (
          <Block
            title="Non-IT Companies (A–Z)"
            subtitle={`${filteredNonIT.length} companies hiring now`}
          >
            <CompanyGrid companies={filteredNonIT} />
          </Block>
        )}
        {(tab === "all" || tab === "tech-skills") && (
          <Block title="Technical Skills (A–Z)" subtitle="In-demand skills across the industry">
            <SkillGrid skills={filteredTech} onPick={(s) => setQuery(s)} />
          </Block>
        )}
        {(tab === "all" || tab === "soft-skills") && (
          <Block title="Non-Technical Skills" subtitle="Soft skills that recruiters love">
            <SkillGrid skills={filteredSoft} onPick={(s) => setQuery(s)} />
          </Block>
        )}
      </div>
    </section>
  );
}

/* ---------- helpers ---------- */
function filterCompanies(arr: Company[], q: string, loc: string | null) {
  return arr.filter(
    (c) =>
      (!q ||
        c.name.toLowerCase().includes(q) ||
        c.location.toLowerCase().includes(q) ||
        (c.industry?.toLowerCase().includes(q) ?? false)) &&
      (!loc || c.location === loc),
  );
}
function filterSkills(arr: Skill[], q: string, cat: string | null) {
  return arr.filter(
    (s) =>
      (!q ||
        s.name.toLowerCase().includes(q) ||
        s.roles.some((r) => r.toLowerCase().includes(q))) &&
      (!cat || s.roles.some((r) => r.toLowerCase().includes(cat.toLowerCase().split(" ")[0]))),
  );
}

/* ---------- sub-components ---------- */
function Dropdown({
  open,
  onToggle,
  label,
  icon,
  children,
  active,
  onClear,
}: {
  open: boolean;
  onToggle: () => void;
  label: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  active: boolean;
  onClear: () => void;
}) {
  return (
    <div className="relative">
      <button
        onClick={onToggle}
        className={`w-full md:w-auto flex items-center justify-between gap-2 px-4 py-3 rounded-xl glass text-sm min-w-[180px] ${active ? "ring-neon" : ""}`}
      >
        <span className="flex items-center gap-2">
          {icon}
          <span className="truncate max-w-[140px]">{label}</span>
        </span>
        {active ? (
          <span
            onClick={(e) => {
              e.stopPropagation();
              onClear();
            }}
            className="cursor-pointer text-muted-foreground hover:text-foreground"
          >
            <X className="size-4" />
          </span>
        ) : (
          <ChevronDown className={`size-4 transition ${open ? "rotate-180" : ""}`} />
        )}
      </button>
      {open && (
        <div
          className="absolute left-0 md:right-0 md:left-auto top-[calc(100%+0.5rem)] z-[9999] w-[min(92vw,560px)] rounded-2xl p-3 shadow-2xl max-h-[420px] overflow-auto scrollbar-thin border border-border"
          style={{ background: "oklch(0.14 0.05 295)", backdropFilter: "none" }}
        >
          {children}
        </div>
      )}
    </div>
  );
}
function DropdownSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mb-2">
      <div className="px-3 pt-2 pb-1 text-[10px] uppercase tracking-wider text-muted-foreground">
        {title}
      </div>
      <div className="grid grid-cols-2 gap-1">{children}</div>
    </div>
  );
}
function DropdownItem({
  children,
  onClick,
  active,
}: {
  children: React.ReactNode;
  onClick: () => void;
  active?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      className={`text-left text-sm px-3 py-2 rounded-lg transition ${active ? "bg-white/10 text-foreground" : "hover:bg-white/5 text-muted-foreground hover:text-foreground"}`}
    >
      {children}
    </button>
  );
}
function Chip({ children, onClear }: { children: React.ReactNode; onClear: () => void }) {
  return (
    <span className="inline-flex items-center gap-2 glass rounded-full pl-3 pr-2 py-1 text-xs">
      {children}
      <button onClick={onClear} className="rounded-full p-0.5 hover:bg-white/10">
        <X className="size-3" />
      </button>
    </span>
  );
}
function Block({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="flex items-end justify-between mb-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight">{title}</h2>
          <p className="text-sm text-muted-foreground mt-1">{subtitle}</p>
        </div>
      </div>
      {children}
    </div>
  );
}
function Empty() {
  return (
    <div className="col-span-full glass rounded-2xl py-12 text-center text-muted-foreground">
      No results found — try different keywords.
    </div>
  );
}

function CompanyGrid({ companies }: { companies: Company[] }) {
  if (!companies.length) return <Empty />;
  return (
    <div className="flex gap-4 overflow-x-auto scrollbar-thin pb-3 snap-x">
      {companies.map((c) => (
        <div
          key={c.name}
          className="snap-start shrink-0 w-72 glass rounded-2xl p-5 transition-all hover:-translate-y-1 hover:ring-neon"
        >
          <div className="flex items-center gap-3">
            <div
              className="size-12 rounded-xl flex items-center justify-center bg-white/5 border border-white/10"
              style={{ boxShadow: "var(--glow-primary)" }}
            >
              <CompanyIcon name={c.name} fallback={c.logo} size={26} />
            </div>
            <div className="min-w-0">
              <div className="font-semibold truncate">{c.name}</div>
              <div className="text-xs text-muted-foreground flex items-center gap-1">
                <MapPin className="size-3" />
                {c.location}
              </div>
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between text-xs">
            <span className="glass rounded-full px-2.5 py-1">{c.industry ?? c.type}</span>
            <span className="text-[var(--neon)] font-semibold">{c.openJobs} open jobs</span>
          </div>
          <button className="mt-4 w-full flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-medium glass hover:ring-neon transition">
            View Jobs <ArrowRight className="size-4" />
          </button>
        </div>
      ))}
    </div>
  );
}

function SkillGrid({ skills, onPick }: { skills: Skill[]; onPick: (name: string) => void }) {
  if (!skills.length) return <Empty />;
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
      {skills.map((s) => (
        <button
          key={s.name}
          onClick={() => onPick(s.name)}
          className="text-left glass rounded-2xl p-4 transition-all hover:-translate-y-0.5 hover:ring-neon group"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <SkillIcon name={s.name} fallback={s.icon} size={24} />
              <span className="font-semibold">{s.name}</span>
            </div>
            <span className="text-xs text-[var(--neon)]">{s.demand}%</span>
          </div>
          <div className="mt-3 h-1.5 rounded-full bg-white/5 overflow-hidden">
            <div
              className="h-full rounded-full transition-all group-hover:animate-pulse-glow"
              style={{ width: `${s.demand}%`, background: "var(--gradient-primary)" }}
            />
          </div>
          <div className="mt-3 text-xs text-muted-foreground line-clamp-1">
            {s.roles.join(" · ")}
          </div>
        </button>
      ))}
    </div>
  );
}

function JobCard({ job }: { job: Job }) {
  const { saved, applied, toggleSaved, apply } = useJobActionState(makeJobKey(job));

  return (
    <div className="glass rounded-2xl p-5 transition-all hover:-translate-y-1 hover:ring-neon flex flex-col">
      <div className="flex items-start justify-between">
        <div>
          <h3 className="font-semibold text-lg leading-tight">{job.title}</h3>
          <p className="text-sm text-muted-foreground mt-1">{job.company}</p>
        </div>
        <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
          {job.posted}
        </span>
      </div>
      <div className="flex flex-wrap gap-2 mt-3 text-xs text-muted-foreground">
        <span className="flex items-center gap-1">
          <MapPin className="size-3" />
          {job.location}
        </span>
        <span className="flex items-center gap-1">
          <Briefcase className="size-3" />
          {job.type}
        </span>
      </div>
      <div className="flex flex-wrap gap-1.5 mt-3">
        {job.skills.map((s) => (
          <span key={s} className="text-[11px] px-2 py-0.5 rounded-full glass">
            {s}
          </span>
        ))}
      </div>
      <div className="mt-auto pt-4 flex items-center justify-between">
        <span className="text-sm font-semibold neon-text">{job.salary}</span>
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
            className="text-xs font-medium px-3 py-1.5 rounded-lg text-primary-foreground disabled:cursor-default disabled:opacity-70"
            style={{ background: "var(--gradient-primary)" }}
          >
            {applied ? "Applied" : "Apply"}
          </button>
        </div>
      </div>
    </div>
  );
}

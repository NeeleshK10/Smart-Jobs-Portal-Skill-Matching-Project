import { createFileRoute, Link } from "@tanstack/react-router";
import { Search, Sparkles, ArrowRight } from "lucide-react";
import { useState } from "react";

export const Route = createFileRoute("/")({
  component: Index,
  head: () => ({
    meta: [
      { title: "SmartJobs — Find your next role" },
      { name: "description", content: "AI-powered job search across IT & Non-IT companies, skills and locations." },
    ],
  }),
});

function Index() {
  const [q, setQ] = useState("");
  return (
    <main className="px-4 sm:px-6 lg:px-8">
      <section className="mx-auto max-w-5xl pt-20 sm:pt-28 pb-20 text-center">
        <div className="inline-flex items-center gap-2 glass rounded-full px-4 py-1.5 text-xs text-muted-foreground mb-6">
          <Sparkles className="size-3.5 text-[var(--neon)]" /> AI-Powered Job Discovery
        </div>
        <h1 className="text-5xl sm:text-7xl font-bold tracking-tight">
          Find your <span className="neon-text">next role</span>
        </h1>
        <p className="mt-5 text-muted-foreground max-w-2xl mx-auto">
          Search across thousands of IT &amp; Non-IT companies, skills, locations and roles — reimagined for the AI era.
        </p>

        <div className="mt-10 glass-strong neon-glow rounded-2xl p-3 flex items-center gap-2">
          <div className="flex-1 flex items-center gap-3 px-3">
            <Search className="size-5 text-[var(--neon)]" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search title, company, skill…"
              className="w-full bg-transparent outline-none py-3 placeholder:text-muted-foreground"
            />
          </div>
          <Link
            to="/jobs"
            className="rounded-xl px-5 sm:px-6 py-3 font-semibold text-primary-foreground transition hover:scale-[1.02] inline-flex items-center gap-2"
            style={{ background: "var(--gradient-primary)", boxShadow: "var(--glow-primary)" }}
          >
            Explore Jobs <ArrowRight className="size-4" />
          </Link>
        </div>

        <div className="mt-6 flex flex-wrap justify-center gap-2 text-xs text-muted-foreground">
          {["React", "Python", "AI/ML", "Bengaluru", "Google", "Zomato"].map((t) => (
            <Link key={t} to="/jobs" className="glass rounded-full px-3 py-1 hover:ring-neon transition">
              {t}
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}

import { createFileRoute } from "@tanstack/react-router";
import { TrendingUp } from "lucide-react";

export const Route = createFileRoute("/analytics")({
  component: Analytics,
  head: () => ({ meta: [{ title: "Analytics — SmartJobs" }] }),
});

const TRENDS = [
  { name: "AI / ML Engineer", growth: 92 },
  { name: "Full Stack Developer", growth: 84 },
  { name: "Data Scientist", growth: 78 },
  { name: "DevOps Engineer", growth: 71 },
  { name: "Cybersecurity Analyst", growth: 66 },
  { name: "Product Manager", growth: 58 },
];

function Analytics() {
  return (
    <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
      <h1 className="text-4xl sm:text-5xl font-bold tracking-tight">Hiring <span className="neon-text">Analytics</span></h1>
      <p className="text-muted-foreground mt-3">Trending roles and demand growth across India.</p>
      <div className="mt-10 grid gap-3">
        {TRENDS.map((t) => (
          <div key={t.name} className="glass rounded-2xl p-5 hover:ring-neon transition">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-medium">
                <TrendingUp className="size-4 text-[var(--neon)]" />
                {t.name}
              </div>
              <span className="text-sm text-[var(--neon)] font-semibold">+{t.growth}%</span>
            </div>
            <div className="mt-3 h-1.5 rounded-full bg-white/5 overflow-hidden">
              <div className="h-full rounded-full" style={{ width: `${t.growth}%`, background: "var(--gradient-primary)" }} />
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}

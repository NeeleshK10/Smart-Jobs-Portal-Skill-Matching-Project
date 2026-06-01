import { createFileRoute } from "@tanstack/react-router";
import { LayoutDashboard, Briefcase, Eye, Heart } from "lucide-react";
import { ResumeAnalyzer } from "@/components/ResumeAnalyzer";
import { useDashboardStats } from "@/lib/dashboard-stats";

export const Route = createFileRoute("/dashboard")({
  component: Dashboard,
  head: () => ({ meta: [{ title: "Dashboard — SmartJobs" }] }),
});

function Dashboard() {
  const stats = useDashboardStats();
  const statCards = [
    { label: "Applications", value: stats.applications, icon: Briefcase },
    { label: "Profile Views", value: stats.profileViews, icon: Eye },
    { label: "Saved Jobs", value: stats.savedJobs, icon: Heart },
    { label: "Matches", value: stats.matches, icon: LayoutDashboard },
  ];

  return (
    <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
      <h1 className="text-4xl sm:text-5xl font-bold tracking-tight">
        Your <span className="neon-text">Dashboard</span>
      </h1>
      <p className="text-muted-foreground mt-3">
        Track applications, profile activity and matches.
      </p>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-10">
        {statCards.map((s) => (
          <div key={s.label} className="glass rounded-2xl p-6 hover:ring-neon transition">
            <s.icon className="size-5 text-[var(--neon)]" />
            <div className="mt-4 text-3xl font-bold neon-text">{s.value}</div>
            <div className="text-sm text-muted-foreground mt-1">{s.label}</div>
          </div>
        ))}
      </div>

      <ResumeAnalyzer />
    </main>
  );
}

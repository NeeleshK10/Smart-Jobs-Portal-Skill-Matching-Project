import { createFileRoute } from "@tanstack/react-router";
import { JobsSection } from "@/components/JobsSection";

export const Route = createFileRoute("/jobs")({
  component: JobsPage,
  head: () => ({
    meta: [
      { title: "Jobs — SmartJobs" },
      { name: "description", content: "Browse IT & Non-IT jobs, companies and skills across India." },
    ],
  }),
});

function JobsPage() {
  return (
    <main className="min-h-screen">
      <JobsSection />
    </main>
  );
}

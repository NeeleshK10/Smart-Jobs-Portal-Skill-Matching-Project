import { Link, useRouterState } from "@tanstack/react-router";
import { Briefcase } from "lucide-react";

const NAV = [
  { to: "/", label: "Home" },
  { to: "/jobs", label: "Jobs" },
  { to: "/dashboard", label: "Dashboard" },
  { to: "/analytics", label: "Analytics" },
] as const;

export function Header() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  return (
    <header className="sticky top-0 z-40 px-4 sm:px-6 lg:px-10 pt-5">
      <div className="mx-auto max-w-7xl flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-3">
          <span
            className="size-11 rounded-2xl flex items-center justify-center"
            style={{ background: "var(--gradient-primary)", boxShadow: "var(--glow-primary)" }}
          >
            <Briefcase className="size-5 text-primary-foreground" />
          </span>
          <span className="text-2xl font-bold neon-text">SmartJobs</span>
        </Link>

        <nav className="hidden md:flex items-center gap-1 glass rounded-full px-2 py-1.5">
          {NAV.map((n) => {
            const active = n.to === "/" ? pathname === "/" : pathname.startsWith(n.to);
            return (
              <Link
                key={n.to}
                to={n.to}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                  active
                    ? "text-foreground ring-neon"
                    : "text-muted-foreground hover:text-foreground"
                }`}
                style={active ? { background: "oklch(1 0 0 / 0.06)" } : undefined}
              >
                {n.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}

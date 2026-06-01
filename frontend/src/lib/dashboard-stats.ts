import { useEffect, useState, useSyncExternalStore } from "react";

export type DashboardStats = {
  applications: number;
  profileViews: number;
  savedJobs: number;
  matches: number;
};

const STATS_KEY = "smartjobs.dashboard.stats.v1";
const SAVED_JOBS_KEY = "smartjobs.savedJobs.v1";
const APPLIED_JOBS_KEY = "smartjobs.appliedJobs.v1";
const STATS_EVENT = "smartjobs:dashboard-stats";
const JOB_ACTIONS_EVENT = "smartjobs:job-actions";

const DEFAULT_STATS: DashboardStats = {
  applications: 0,
  profileViews: 0,
  savedJobs: 0,
  matches: 0,
};

let cachedStats = DEFAULT_STATS;
let cachedStatsRaw = "";

function canUseStorage() {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function normalizeStats(value: Partial<DashboardStats> | null | undefined): DashboardStats {
  return {
    applications: Math.max(0, Math.floor(Number(value?.applications ?? 0))),
    profileViews: Math.max(0, Math.floor(Number(value?.profileViews ?? 0))),
    savedJobs: Math.max(0, Math.floor(Number(value?.savedJobs ?? 0))),
    matches: Math.max(0, Math.floor(Number(value?.matches ?? 0))),
  };
}

export function readDashboardStats(): DashboardStats {
  if (!canUseStorage()) return cachedStats;
  try {
    const raw = window.localStorage.getItem(STATS_KEY) || "";
    if (raw === cachedStatsRaw) return cachedStats;
    cachedStatsRaw = raw;
    cachedStats = normalizeStats(JSON.parse(raw || "null"));
  } catch {
    cachedStats = DEFAULT_STATS;
  }
  return cachedStats;
}

export function updateDashboardStats(updater: (stats: DashboardStats) => DashboardStats) {
  const next = normalizeStats(updater(readDashboardStats()));
  cachedStats = next;
  if (canUseStorage()) {
    cachedStatsRaw = JSON.stringify(next);
    window.localStorage.setItem(STATS_KEY, cachedStatsRaw);
    window.dispatchEvent(new Event(STATS_EVENT));
  }
}

export function recordResumeUpload(score: number) {
  updateDashboardStats((stats) => ({
    ...stats,
    profileViews: stats.profileViews + 1,
    matches: score >= 60 ? stats.matches + 1 : stats.matches,
  }));
}

function subscribeDashboardStats(callback: () => void) {
  if (!canUseStorage()) return () => undefined;
  const listener = () => {
    readDashboardStats();
    callback();
  };
  window.addEventListener(STATS_EVENT, listener);
  window.addEventListener("storage", listener);
  return () => {
    window.removeEventListener(STATS_EVENT, listener);
    window.removeEventListener("storage", listener);
  };
}

export function useDashboardStats() {
  return useSyncExternalStore(subscribeDashboardStats, readDashboardStats, () => DEFAULT_STATS);
}

export function makeJobKey(job: { title: string; company: string; location: string }) {
  return `${job.company}::${job.title}::${job.location}`.toLowerCase();
}

function readIdSet(key: string) {
  if (!canUseStorage()) return new Set<string>();
  try {
    const value = JSON.parse(window.localStorage.getItem(key) || "[]");
    return new Set(Array.isArray(value) ? value.filter((item) => typeof item === "string") : []);
  } catch {
    return new Set<string>();
  }
}

function writeIdSet(key: string, ids: Set<string>) {
  if (!canUseStorage()) return;
  window.localStorage.setItem(key, JSON.stringify([...ids]));
  window.dispatchEvent(new Event(JOB_ACTIONS_EVENT));
}

export function isJobSaved(jobKey: string) {
  return readIdSet(SAVED_JOBS_KEY).has(jobKey);
}

export function isJobApplied(jobKey: string) {
  return readIdSet(APPLIED_JOBS_KEY).has(jobKey);
}

export function toggleSavedJob(jobKey: string) {
  const ids = readIdSet(SAVED_JOBS_KEY);
  const nextSaved = !ids.has(jobKey);
  if (nextSaved) {
    ids.add(jobKey);
  } else {
    ids.delete(jobKey);
  }
  writeIdSet(SAVED_JOBS_KEY, ids);
  updateDashboardStats((stats) => ({
    ...stats,
    savedJobs: stats.savedJobs + (nextSaved ? 1 : -1),
  }));
  return nextSaved;
}

export function applyJobOnce(jobKey: string) {
  const ids = readIdSet(APPLIED_JOBS_KEY);
  if (ids.has(jobKey)) return false;
  ids.add(jobKey);
  writeIdSet(APPLIED_JOBS_KEY, ids);
  updateDashboardStats((stats) => ({
    ...stats,
    applications: stats.applications + 1,
  }));
  return true;
}

export function useJobActionState(jobKey: string) {
  const [, setVersion] = useState(0);

  useEffect(() => {
    if (!canUseStorage()) return;
    const refresh = () => setVersion((version) => version + 1);
    window.addEventListener(JOB_ACTIONS_EVENT, refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener(JOB_ACTIONS_EVENT, refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);

  const forceUpdate = () => setVersion((version) => version + 1);

  return {
    saved: isJobSaved(jobKey),
    applied: isJobApplied(jobKey),
    toggleSaved: () => {
      toggleSavedJob(jobKey);
      forceUpdate();
    },
    apply: () => {
      applyJobOnce(jobKey);
      forceUpdate();
    },
  };
}

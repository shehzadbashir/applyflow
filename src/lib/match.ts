import type { Job, Profile } from "./types";

export interface JobMatch {
  score: number;
  matched: string[];
  missing: string[];
  descHits: string[];
}

const STOP = new Set(["and", "or", "of", "the", "in", "for", "with", "to"]);

function normalize(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9+#/.\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function tokens(value: string): string[] {
  return normalize(value)
    .split(" ")
    .filter((t) => t.length > 1 && !STOP.has(t));
}

function contains(a: string, b: string): boolean {
  const ta = tokens(a);
  const tb = tokens(b);
  if (ta.length === 0 || tb.length === 0) return false;
  return tb.every((t) => ta.includes(t));
}

export function computeMatch(job: Job, profile: Profile): JobMatch {
  const jobSkills = job.skills.map(normalize);
  const profileSkills = profile.skills.map(normalize);
  const haystack = `${job.title} ${job.description} ${job.skills.join(" ")}`;

  const matched: string[] = [];
  const missing: string[] = [];
  for (const raw of job.skills) {
    const norm = normalize(raw);
    if (
      profileSkills.includes(norm) ||
      profileSkills.some((p) => contains(norm, p) || contains(p, norm))
    ) {
      matched.push(raw);
    } else {
      missing.push(raw);
    }
  }

  const profileTokens = new Set(profile.skills.flatMap(tokens));
  const descHits: string[] = [];
  for (const t of tokens(haystack)) {
    if (profileTokens.has(t) && !descHits.includes(t)) descHits.push(t);
  }

  const total = jobSkills.length;
  const ratio = total === 0 ? 0 : matched.length / total;
  let score = Math.round(ratio * 82);
  const hitBonus = Math.min(descHits.length, 6) * 3;
  score = Math.min(99, score + hitBonus);
  if (score > 0 && profile.summary.length > 0) score = Math.min(99, score + 2);

  return { score, matched, missing, descHits };
}

export function rankJobs(jobs: Job[], profile: Profile) {
  return jobs
    .map((job) => ({ job, match: computeMatch(job, profile) }))
    .sort((a, b) => b.match.score - a.match.score);
}

export function statusLabel(statusKey: string): string {
  switch (statusKey) {
    case "saved":
      return "Saved";
    case "applied":
      return "Applied";
    case "interview":
      return "Interview";
    case "offer":
      return "Offer";
    case "rejected":
      return "Rejected";
    case "withdrawn":
      return "Withdrawn";
    default:
      return statusKey;
  }
}

export function statusColor(statusKey: string): string {
  switch (statusKey) {
    case "saved":
      return "bg-slate-500";
    case "applied":
      return "bg-sky-500";
    case "interview":
      return "bg-indigo-500";
    case "offer":
      return "bg-emerald-500";
    case "rejected":
      return "bg-rose-500";
    case "withdrawn":
      return "bg-amber-500";
    default:
      return "bg-slate-500";
  }
}
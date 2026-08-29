"use client";

import { useMemo, useState } from "react";
import { useAppState, useDispatch } from "@/lib/store";
import { computeMatch, statusLabel } from "@/lib/match";
import { Badge, ScoreRing, SectionLabel } from "./ui";
import { GlobeIcon, SearchIcon } from "./icons";

export function JobBoard({ onOpenJob }: { onOpenJob: (id: string | null) => void }) {
  const state = useAppState();
  const dispatch = useDispatch();
  const [query, setQuery] = useState("");
  const [remoteOnly, setRemoteOnly] = useState(false);
  const [visaOnly, setVisaOnly] = useState(false);

  const rows = useMemo(() => {
    const q = query.toLowerCase().trim();
    let jobs = state.jobs;
    if (q) {
      jobs = jobs.filter((j) =>
        `${j.title} ${j.company} ${j.skills.join(" ")} ${j.location}`.toLowerCase().includes(q)
      );
    }
    if (remoteOnly) jobs = jobs.filter((j) => j.remote);
    if (visaOnly) jobs = jobs.filter((j) => j.visaSponsored);
    return jobs
      .map((job) => ({ job, match: computeMatch(job, state.profile) }))
      .sort((a, b) => b.match.score - a.match.score);
  }, [state.jobs, state.profile, query, remoteOnly, visaOnly]);

  return (
    <aside className="flex h-full flex-col border-r border-slate-800">
      <div className="border-b border-slate-800 p-3">
        <div className="relative">
          <SearchIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search roles, skills, companies…"
            className="w-full rounded-lg border border-slate-700 bg-slate-900 py-2 pl-9 pr-3 text-[13px] text-slate-200 placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none"
          />
        </div>
        <div className="mt-2 flex items-center gap-3">
          <label className="flex cursor-pointer items-center gap-1.5 text-[12px] text-slate-400">
            <input
              type="checkbox"
              checked={remoteOnly}
              onChange={(e) => setRemoteOnly(e.target.checked)}
              className="accent-indigo-500"
            />
            Remote
          </label>
          <label className="flex cursor-pointer items-center gap-1.5 text-[12px] text-slate-400">
            <input
              type="checkbox"
              checked={visaOnly}
              onChange={(e) => setVisaOnly(e.target.checked)}
              className="accent-indigo-500"
            />
            Visa sponsored
          </label>
          <span className="ml-auto text-[11px] text-slate-600">{rows.length} roles</span>
        </div>
      </div>

      <div className="flex-1 space-y-2 overflow-y-auto p-3">
        <SectionLabel>Best matches first</SectionLabel>
        {rows.map(({ job, match }) => {
          const app = state.applications.find((a) => a.jobId === job.id);
          const active = state.activeJobId === job.id;
          return (
            <button
              key={job.id}
              type="button"
              onClick={() => {
                dispatch({ type: "select_job", jobId: job.id });
                onOpenJob(job.id);
              }}
              className={`block w-full rounded-xl border p-3 text-left transition-colors ${
                active
                  ? "border-indigo-500/60 bg-indigo-500/10"
                  : "border-slate-800 bg-slate-900/60 hover:border-slate-700 hover:bg-slate-900"
              }`}
            >
              <div className="flex items-start gap-3">
                <ScoreRing score={match.score} size={42} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-semibold text-slate-100">
                    {job.title}
                  </p>
                  <p className="truncate text-[12px] text-slate-400">
                    {job.company} · {job.location}
                  </p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                    {job.remote && (
                      <Badge tone="sky">
                        <GlobeIcon className="h-3 w-3" /> Remote
                      </Badge>
                    )}
                    {job.visaSponsored && <Badge tone="emerald">Visa</Badge>}
                    {app && <Badge tone="indigo">{statusLabel(app.status)}</Badge>}
                    <span className="text-[11px] text-slate-600">{job.salary}</span>
                  </div>
                </div>
              </div>
            </button>
          );
        })}
        {rows.length === 0 && (
          <p className="px-2 py-6 text-center text-[13px] text-slate-500">
            No roles match your filters.
          </p>
        )}
      </div>
    </aside>
  );
}
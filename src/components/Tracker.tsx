"use client";

import { useAppState, useDispatch } from "@/lib/store";
import { computeMatch, statusLabel } from "@/lib/match";
import { STATUSES_ALL } from "./consts";
import { Badge, Card, ScoreRing, SectionLabel, timeAgo } from "./ui";

export function Tracker() {
  const state = useAppState();
  const dispatch = useDispatch();

  const counts = new Map<string, number>();
  state.applications.forEach((a) => {
    counts.set(a.status, (counts.get(a.status) ?? 0) + 1);
  });

  return (
    <div className="mx-auto max-w-[1400px] p-4">
      <div className="mb-4 rounded-xl border border-indigo-500/30 bg-indigo-500/[0.06] p-4">
        <SectionLabel>Read-only status from the agent</SectionLabel>
        <p className="mt-1 text-[13px] text-slate-300">
          The agent reads this pipeline with the <code className="rounded bg-slate-800 px-1 py-0.5 font-mono text-[12px] text-indigo-300">get_application_overview</code> WebMCP tool and moves cards through{" "}
          <code className="rounded bg-slate-800 px-1 py-0.5 font-mono text-[12px] text-indigo-300">update_application_status</code> — every move is staged for your approval in the agent activity feed.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {STATUSES_ALL.map((status) => {
          const apps = state.applications.filter((a) => a.status === status);
          return (
            <Card key={status} className="flex flex-col">
              <div className="flex items-center justify-between border-b border-slate-800 px-3.5 py-2.5">
                <p className="text-[13px] font-semibold text-slate-200">
                  {statusLabel(status)}
                </p>
                <Badge tone="slate">{apps.length}</Badge>
              </div>
              <div className="flex-1 space-y-2 p-2.5">
                {apps.map((a) => {
                  const job = state.jobs.find((j) => j.id === a.jobId);
                  if (!job) return null;
                  const match = computeMatch(job, state.profile);
                  return (
                    <button
                      key={a.jobId}
                      type="button"
                      onClick={() => {
                        dispatch({ type: "select_job", jobId: job.id });
                      }}
                      className="flex w-full items-center gap-3 rounded-lg border border-slate-800 bg-slate-950/40 p-2.5 text-left transition-colors hover:border-slate-700"
                    >
                      <ScoreRing score={match.score} size={36} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[12.5px] font-medium text-slate-200">
                          {job.title}
                        </p>
                        <p className="truncate text-[11px] text-slate-500">
                          {job.company} · {timeAgo(a.lastActivity)}
                        </p>
                      </div>
                      {a.notes.length > 0 && (
                        <Badge tone="sky">{a.notes.length} notes</Badge>
                      )}
                    </button>
                  );
                })}
                {apps.length === 0 && (
                  <p className="py-4 text-center text-[11.5px] text-slate-600">
                    Empty
                  </p>
                )}
              </div>
            </Card>
          );
        })}
      </div>

      {state.applications.length === 0 && (
        <p className="mt-6 text-center text-[13px] text-slate-500">
          No applications yet — ask the agent to find and apply to a job, or hit
          "Apply now" on any role.
        </p>
      )}
    </div>
  );
}
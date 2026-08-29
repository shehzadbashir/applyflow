"use client";

import { useMemo } from "react";
import { useAppState, useDispatch } from "@/lib/store";
import { computeMatch, statusLabel } from "@/lib/match";
import { buildCoverLetter, buildHighlights } from "@/lib/coverletter";
import { Badge, Button, Card, ScoreRing, SectionLabel } from "./ui";
import { ActivityFeed } from "./ActivityFeed";
import { CheckIcon, PencilIcon, SparkIcon } from "./icons";
import { STATUSES_ALL } from "./consts";
import type { ApplicationStatus } from "@/lib/types";

export function JobWorkspace({ jobId }: { jobId: string }) {
  const state = useAppState();
  const dispatch = useDispatch();
  const job = state.jobs.find((j) => j.id === jobId);
  const match = useMemo(
    () => (job ? computeMatch(job, state.profile) : null),
    [job, state.profile]
  );
  const app = state.applications.find((a) => a.jobId === jobId);
  const draft = state.drafts.find((d) => d.jobId === jobId);

  if (!job || !match) {
    return (
      <div className="flex h-full items-center justify-center p-8 text-slate-500">
        Select a role to open its workspace.
      </div>
    );
  }

  const draftCoverLetter = () => {
    dispatch({
      type: "set_cover_letter",
      jobId: job.id,
      text: buildCoverLetter(job, state.profile, match, "professional"),
    });
  };

  const draftHighlights = () => {
    dispatch({
      type: "set_highlights",
      jobId: job.id,
      items: buildHighlights(job, state.profile, match),
    });
  };

  return (
    <div className="flex h-full flex-col gap-4 overflow-y-auto p-4">
      <Card className="p-4">
        <div className="flex flex-wrap items-start gap-4">
          <ScoreRing score={match.score} size={64} />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-bold tracking-tight text-white">
                {job.title}
              </h2>
              {app && <Badge tone="indigo">{statusLabel(app.status)}</Badge>}
              {job.visaSponsored && <Badge tone="emerald">Visa sponsored</Badge>}
              {job.remote && <Badge tone="sky">Remote</Badge>}
            </div>
            <p className="text-[13px] text-slate-400">
              {job.company} · {job.location}
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              <Badge tone="slate">{job.salary}</Badge>
              <Badge tone="slate">{job.employmentType}</Badge>
              <Badge tone="slate">Posted {job.postedDaysAgo}d ago</Badge>
            </div>
          </div>
          <div className="flex flex-col items-end gap-2">
            <div className="flex gap-2">
              <Button
                variant={app ? "ghost" : "emerald"}
                disabled={!!app}
                title="You can apply directly — an agent calls create_application the same way."
                onClick={() => dispatch({ type: "apply_now", jobId: job.id })}
              >
                <CheckIcon className="h-3.5 w-3.5" />
                {app ? "Applied" : "Apply now"}
              </Button>
              <Button
                variant="subtle"
                title="Drafts a professional cover letter into the editor."
                onClick={draftCoverLetter}
              >
                <PencilIcon className="h-3.5 w-3.5" /> Draft letter
              </Button>
              <Button
                variant="subtle"
                title="Tailors CV bullets to this role."
                onClick={draftHighlights}
              >
                <SparkIcon className="h-3.5 w-3.5" /> Tailor CV
              </Button>
            </div>
          </div>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div>
            <SectionLabel className="mb-1.5">
              Strong matches · {match.matched.length}
            </SectionLabel>
            <div className="flex flex-wrap gap-1.5">
              {match.matched.map((s) => (
                <Badge key={s} tone="emerald">{s}</Badge>
              ))}
              {match.matched.length === 0 && (
                <span className="text-[12px] text-slate-500">None</span>
              )}
            </div>
          </div>
          <div>
            <SectionLabel className="mb-1.5">
              Gaps the agent can address · {match.missing.length}
            </SectionLabel>
            <div className="flex flex-wrap gap-1.5">
              {match.missing.map((s) => (
                <Badge key={s} tone="rose">{s}</Badge>
              ))}
              {match.missing.length === 0 && (
                <span className="text-[12px] text-slate-500">None — great fit</span>
              )}
            </div>
          </div>
        </div>
      </Card>

      <div className="grid gap-4 xl:grid-cols-3">
        <Card className="p-4">
          <SectionLabel className="mb-2">The role</SectionLabel>
          <p className="text-[13px] leading-relaxed text-slate-300">
            {job.description}
          </p>

          <div className="mt-4">
            <SectionLabel className="mb-2">Application & stage</SectionLabel>

            <form
              toolname="submit_application"
              tooldescription="Submit your reviewed application for the selected job on this page."
              onSubmit={(e) => {
                e.preventDefault();
                if (app) return;
                const data = new FormData(e.currentTarget);
                dispatch({ type: "apply_now", jobId: job.id });
                const note = String(data.get("notes") ?? "").trim();
                if (note) dispatch({ type: "add_note", jobId: job.id, text: note });
              }}
              className="space-y-2 rounded-lg border border-indigo-500/30 bg-indigo-500/[0.06] p-3"
            >
              <div className="grid gap-2 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[11px] font-medium text-slate-400">
                    Full name
                  </label>
                  <input
                    type="text"
                    name="fullName"
                    required
                    defaultValue={state.profile.name}
                    toolparamdescription="The applicant's full name."
                    className="w-full rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-[13px] text-slate-200 focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-medium text-slate-400">
                    Email
                  </label>
                  <input
                    type="email"
                    name="email"
                    required
                    defaultValue={state.profile.email}
                    toolparamdescription="Contact email for the application."
                    className="w-full rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-[13px] text-slate-200 focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-medium text-slate-400">
                  Phone
                </label>
                <input
                  type="tel"
                  name="phone"
                  defaultValue={state.profile.phone}
                  toolparamdescription="Contact phone number."
                  className="w-full rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-[13px] text-slate-200 focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <textarea
                name="notes"
                rows={2}
                placeholder="Optional note for the recruiter…"
                toolparamdescription="Optional message or note for the recruiter."
                className="w-full rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-[13px] text-slate-200 placeholder:text-slate-600 focus:border-indigo-500 focus:outline-none"
              />
              <button
                type="submit"
                disabled={!!app}
                className="w-full rounded-lg bg-indigo-500 py-2 text-[13px] font-semibold text-white transition-colors hover:bg-indigo-400 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {app ? "Application submitted" : "Review & submit application"}
              </button>
            </form>

            <div className="mt-3 flex items-center gap-2 rounded-lg border border-slate-800 p-2.5">
              <label className="text-[12px] text-slate-400">Stage</label>
              <select
                value={app?.status ?? "saved"}
                onChange={(e) =>
                  dispatch({
                    type: "set_status",
                    jobId: job.id,
                    to: e.target.value as ApplicationStatus,
                  })
                }
                className="flex-1 rounded-md border border-slate-700 bg-slate-900 px-2 py-1 text-[12px] text-slate-200 focus:outline-none"
              >
                {STATUSES_ALL.map((s) => (
                  <option key={s} value={s}>
                    {statusLabel(s)}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <SectionLabel className="mb-2">
            Shared documents · human + agent edit together
          </SectionLabel>

          <div className="mb-1 flex items-center justify-between">
            <p className="text-[12px] font-semibold text-slate-300">Cover letter</p>
            <span className="text-[11px] text-slate-600">{draft?.coverLetter ? "draft" : "empty"}</span>
          </div>
          <textarea
            value={draft?.coverLetter ?? ""}
            onChange={(e) =>
              dispatch({ type: "set_cover_letter", jobId: job.id, text: e.target.value })
            }
            placeholder="Your cover letter lives here. The agent drafts it via WebMCP — you edit, approve, and own it."
            className="h-44 w-full rounded-lg border border-slate-700 bg-slate-900 p-3 text-[12.5px] leading-relaxed text-slate-200 placeholder:text-slate-600 focus:border-indigo-500 focus:outline-none"
          />

          <div className="mt-4 mb-1 flex items-center justify-between">
            <p className="text-[12px] font-semibold text-slate-300">CV highlights</p>
            <span className="text-[11px] text-slate-600">
              {draft?.highlights.length ?? 0} bullets
            </span>
          </div>
          <ul className="space-y-1.5 rounded-lg border border-slate-800 bg-slate-950/40 p-3">
            {(draft?.highlights ?? []).map((h, i) => (
              <li key={i} className="flex items-start gap-2 text-[12.5px] text-slate-300">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                <span className="flex-1">{h}</span>
                <button
                  type="button"
                  aria-label="Remove"
                  onClick={() =>
                    dispatch({
                      type: "set_highlights",
                      jobId: job.id,
                      items: (draft?.highlights ?? []).filter((_, idx) => idx !== i),
                    })
                  }
                  className="text-slate-600 transition-colors hover:text-rose-400"
                >
                  &times;
                </button>
              </li>
            ))}
            {(!draft || draft.highlights.length === 0) && (
              <li className="text-[12px] text-slate-600">
                Ask your agent for "tailored highlights for this role" — it lands here.
              </li>
            )}
          </ul>

          <div className="mt-4">
            <SectionLabel className="mb-1.5">Notes on this application</SectionLabel>
            {(app?.notes ?? []).slice(-3).map((n, i) => (
              <p key={i} className="mb-1 text-[12px] text-slate-400">
                · {n}
              </p>
            ))}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const input = e.currentTarget.elements.namedItem("note") as HTMLInputElement;
                const text = input.value.trim();
                if (text) dispatch({ type: "add_note", jobId: job.id, text });
                input.value = "";
              }}
              className="flex gap-2"
            >
              <input
                name="note"
                placeholder="Add a note (deadline, contact…)…"
                className="min-w-0 flex-1 rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-[12px] text-slate-200 placeholder:text-slate-600 focus:border-indigo-500 focus:outline-none"
              />
              <Button variant="subtle" className="px-2.5 py-1.5 text-[12px]">Add</Button>
            </form>
          </div>
        </Card>

        <div className="xl:max-h-[760px] xl:overflow-y-auto">
          <ActivityFeed />
        </div>
      </div>
    </div>
  );
}
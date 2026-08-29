"use client";

import { useAppState, useDispatch } from "@/lib/store";
import type { Profile } from "@/lib/types";
import { Badge, Button, Card, SectionLabel } from "./ui";

export function DocsHub() {
  const state = useAppState();
  const dispatch = useDispatch();
  const profile = state.profile;

  const patch = (next: Partial<Profile>) =>
    dispatch({ type: "update_profile", profile: { ...profile, ...next } });

  const setSkills = (value: string) =>
    patch({
      skills: value
        .split(",")
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean),
    });

  return (
    <div className="mx-auto max-w-[1000px] p-4">
      <div className="mb-4">
        <SectionLabel>Your profile</SectionLabel>
        <p className="mt-1 text-[12px] text-slate-500">
          This is the source of truth. Both the CV match scores and the agent's
          tailored documents are computed from what lives here — keep it accurate.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="space-y-3 p-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[11px] font-medium text-slate-400">Name</label>
              <input
                value={profile.name}
                onChange={(e) => patch({ name: e.target.value })}
                className="w-full rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-[13px] text-slate-200 focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-medium text-slate-400">Title</label>
              <input
                value={profile.title}
                onChange={(e) => patch({ title: e.target.value })}
                className="w-full rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-[13px] text-slate-200 focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[11px] font-medium text-slate-400">Email</label>
              <input
                value={profile.email}
                onChange={(e) => patch({ email: e.target.value })}
                className="w-full rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-[13px] text-slate-200 focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-medium text-slate-400">Phone</label>
              <input
                value={profile.phone}
                onChange={(e) => patch({ phone: e.target.value })}
                className="w-full rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-[13px] text-slate-200 focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-medium text-slate-400">Summary</label>
            <textarea
              value={profile.summary}
              onChange={(e) => patch({ summary: e.target.value })}
              rows={4}
              className="w-full rounded-md border border-slate-700 bg-slate-900 px-2.5 py-2 text-[13px] leading-relaxed text-slate-200 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-medium text-slate-400">
              Skills <span className="normal-case text-slate-600">(comma separated)</span>
            </label>
            <input
              value={profile.skills.join(", ")}
              onChange={(e) => setSkills(e.target.value)}
              className="w-full rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-[13px] text-slate-200 focus:border-indigo-500 focus:outline-none"
            />
            <div className="mt-2 flex flex-wrap gap-1.5">
              {profile.skills.slice(0, 12).map((s) => (
                <Badge key={s} tone="indigo">{s}</Badge>
              ))}
            </div>
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-medium text-slate-400">Education</label>
            <input
              value={profile.education}
              onChange={(e) => patch({ education: e.target.value })}
              className="w-full rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-[13px] text-slate-200 focus:border-indigo-500 focus:outline-none"
            />
          </div>
        </Card>

        <div className="space-y-4">
          <Card className="p-4">
            <SectionLabel className="mb-2">Experience</SectionLabel>
            <div className="space-y-3">
              {profile.experience.map((exp, i) => (
                <div key={i} className="rounded-lg border border-slate-800 bg-slate-950/40 p-3">
                  <div className="flex items-start justify-between gap-2">
                    <input
                      value={exp.role}
                      onChange={(e) =>
                        patch({
                          experience: profile.experience.map((x, idx) =>
                            idx === i ? { ...x, role: e.target.value } : x
                          ),
                        })
                      }
                      className="w-full rounded bg-transparent text-[13px] font-semibold text-slate-100 focus:outline-none"
                    />
                    <button
                      type="button"
                      aria-label="Remove role"
                      onClick={() =>
                        patch({ experience: profile.experience.filter((_, idx) => idx !== i) })
                      }
                      className="text-slate-600 transition-colors hover:text-rose-400"
                    >
                      &times;
                    </button>
                  </div>
                  <input
                    value={exp.company}
                    onChange={(e) =>
                      patch({
                        experience: profile.experience.map((x, idx) =>
                          idx === i ? { ...x, company: e.target.value } : x
                        ),
                      })
                    }
                    className="w-full rounded bg-transparent text-[12px] text-slate-400 focus:outline-none"
                  />
                  <textarea
                    value={exp.points.join("\n")}
                    onChange={(e) =>
                      patch({
                        experience: profile.experience.map((x, idx) =>
                          idx === i ? { ...x, points: e.target.value.split("\n") } : x
                        ),
                      })
                    }
                    rows={2}
                    className="mt-1.5 w-full rounded-md border border-slate-800 bg-slate-900 px-2 py-1.5 text-[12px] text-slate-300 focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              ))}
              <Button
                variant="ghost"
                onClick={() =>
                  patch({
                    experience: [
                      ...profile.experience,
                      { role: "New role", company: "", years: "", points: [""] },
                    ],
                  })
                }
              >
                + Add experience
              </Button>
            </div>
          </Card>

          <Card className="p-4">
            <SectionLabel className="mb-2">Committed documents</SectionLabel>
            {state.drafts.filter((d) => d.coverLetter).length === 0 ? (
              <p className="text-[12px] text-slate-500">
                Nothing committed yet. Ask the agent to draft a cover letter for
                a job, approve it, and it appears here.
              </p>
            ) : (
              <ul className="space-y-1.5">
                {state.drafts
                  .filter((d) => d.coverLetter)
                  .map((d) => {
                    const job = state.jobs.find((j) => j.id === d.jobId);
                    return (
                      <li key={d.jobId}>
                        <button
                          type="button"
                          onClick={() => {
                            if (job) dispatch({ type: "select_job", jobId: job.id });
                          }}
                          className="w-full rounded-lg border border-slate-800 px-3 py-2 text-left text-[12.5px] text-slate-300 transition-colors hover:border-slate-700"
                        >
                          {job ? `${job.title} · ${job.company}` : d.jobId}
                          <span className="ml-2 text-[11px] text-slate-600">
                            {d.coverLetter.length} chars
                          </span>
                        </button>
                      </li>
                    );
                  })}
              </ul>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
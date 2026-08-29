"use client";

import { useAppState, useDispatch } from "@/lib/store";
import { Badge, Button, SectionLabel, timeAgo } from "./ui";
import { BotIcon, CheckIcon, UserIcon, XIcon } from "./icons";
import type { ActivityItem } from "@/lib/types";

function kindMeta(item: ActivityItem): { label: string; who: string; agent: boolean } {
  switch (item.kind) {
    case "tool":
      return { label: "Agent", who: "", agent: true };
    case "human":
      return { label: "You", who: "", agent: false };
    case "approved":
      return { label: "Approved", who: "", agent: true };
    case "dismissed":
      return { label: "Dismissed", who: "", agent: true };
    default:
      return { label: "System", who: "", agent: false };
  }
}

export function ActivityFeed() {
  const state = useAppState();
  const dispatch = useDispatch();

  return (
    <div className="flex h-full flex-col">
      <div className="space-y-2 rounded-xl border border-slate-800 bg-slate-900/60 p-3">
        <div className="flex items-center justify-between">
          <SectionLabel>Agent activity</SectionLabel>
          <Badge tone={state.pending.length ? "amber" : "slate"}>
            {state.pending.length} pending
          </Badge>
        </div>

        {state.pending.length > 0 && (
          <div className="space-y-2 border-b border-slate-800 pb-3">
            {state.pending.map((p) => {
              const job = state.jobs.find((j) => j.id === p.jobId);
              return (
                <div
                  key={p.id}
                  className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-3"
                >
                  <div className="flex items-start gap-2">
                    <BotIcon className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                    <div className="min-w-0 flex-1">
                      <p className="text-[13px] font-medium text-amber-200">
                        {p.summary}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-500">
                        Agent request · {timeAgo(p.timestamp)}
                        {job ? ` · ${job.company}` : ""}
                      </p>
                    </div>
                  </div>
                  <div className="mt-2 flex gap-2">
                    <Button
                      variant="emerald"
                      className="flex-1 px-2 py-1 text-[12px]"
                      onClick={() => dispatch({ type: "approve", id: p.id })}
                    >
                      <CheckIcon className="h-3.5 w-3.5" /> Approve
                    </Button>
                    <Button
                      variant="danger"
                      className="flex-1 px-2 py-1 text-[12px]"
                      onClick={() => dispatch({ type: "dismiss", id: p.id })}
                    >
                      <XIcon className="h-3.5 w-3.5" /> Dismiss
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="space-y-1.5">
          {state.activities.slice(0, 30).map((a) => {
            const meta = kindMeta(a);
            return (
              <div key={a.id} className="flex items-start gap-2.5 py-1.5">
                {meta.agent ? (
                  <BotIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-400" />
                ) : (
                  <UserIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-500" />
                )}
                <div className="min-w-0 flex-1">
                  <p className="text-[12px] font-medium text-slate-300">
                    {a.title}
                    {a.tool ? (
                      <span className="ml-1.5 rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-indigo-300">
                        {a.tool}
                      </span>
                    ) : null}
                  </p>
                  <p className="line-clamp-3 text-[11px] leading-relaxed text-slate-500">
                    {a.detail}
                  </p>
                  <p className="mt-0.5 text-[10px] text-slate-600">{timeAgo(a.timestamp)}</p>
                </div>
              </div>
            );
          })}
          {state.activities.length === 0 && (
            <p className="py-4 text-center text-[12px] text-slate-500">
              No activity yet.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
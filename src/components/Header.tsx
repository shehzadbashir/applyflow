"use client";

import { Badge } from "./ui";
import type { Tab } from "@/lib/types";
import { BotIcon, SparkIcon, CheckIcon } from "./icons";

const TABS: { id: Tab; label: string }[] = [
  { id: "board", label: "Job board" },
  { id: "tracker", label: "Tracker" },
  { id: "docs", label: "Profile & docs" },
  { id: "webmcp", label: "WebMCP" },
];

export function Header({
  tab,
  onTab,
  webmcpReady,
  pendingCount,
  onReset,
}: {
  tab: Tab;
  onTab: (tab: Tab) => void;
  webmcpReady: boolean;
  pendingCount: number;
  onReset: () => void;
}) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-800 bg-slate-950/90 backdrop-blur">
      <div className="mx-auto flex max-w-[1400px] items-center gap-4 px-4 py-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-md shadow-indigo-950">
            <SparkIcon className="h-4 w-4" />
          </div>
          <div>
            <p className="text-sm font-bold leading-tight tracking-tight text-white">
              ApplyFlow
            </p>
            <p className="text-[10px] uppercase tracking-wider text-slate-500">
              agent-native job search
            </p>
          </div>
        </div>

        <nav className="hidden items-center gap-1 sm:flex">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => onTab(t.id)}
              className={`rounded-lg px-3 py-1.5 text-[13px] font-medium transition-colors ${
                tab === t.id
                  ? "bg-slate-800 text-white"
                  : "text-slate-400 hover:bg-slate-800/60 hover:text-slate-200"
              }`}
            >
              {t.label}
            </button>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          {pendingCount > 0 && (
            <Badge tone="amber" className="animate-pulse">
              {pendingCount} awaiting approval
            </Badge>
          )}
          <Badge tone={webmcpReady ? "emerald" : "slate"}>
            <BotIcon className="h-3.5 w-3.5" />
            {webmcpReady ? "WebMCP tools live" : "WebMCP unavailable"}
          </Badge>
          {webmcpReady && (
            <Badge tone="sky">
              <CheckIcon className="h-3 w-3" /> 9 tools
            </Badge>
          )}
          <button
            type="button"
            onClick={onReset}
            title="Reset the demo workspace"
            className="hidden rounded-lg border border-slate-700 px-2.5 py-1.5 text-[12px] font-medium text-slate-400 transition-colors hover:bg-slate-800 hover:text-slate-200 sm:inline-flex"
          >
            Reset
          </button>
        </div>
      </div>

      <nav className="flex items-center gap-1 border-t border-slate-800/70 px-4 py-1.5 sm:hidden">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => onTab(t.id)}
            className={`rounded-lg px-3 py-1 text-[13px] font-medium ${
              tab === t.id ? "bg-slate-800 text-white" : "text-slate-400"
            }`}
          >
            {t.label}
          </button>
        ))}
      </nav>
    </header>
  );
}
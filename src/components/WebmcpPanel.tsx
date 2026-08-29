"use client";

import { webmcpAvailable, TOOL_DEFS } from "@/lib/webmcp";
import { Badge, Card, SectionLabel } from "./ui";
import { BotIcon } from "./icons";

export function WebmcpPanel() {
  const ready = webmcpAvailable();

  return (
    <div className="mx-auto max-w-[1000px] space-y-4 p-4">
      <Card className="p-4">
        <div className="flex items-start gap-3">
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border ${
              ready
                ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                : "border-slate-700 bg-slate-800 text-slate-400"
            }`}
          >
            <BotIcon className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-semibold text-white">
              {ready
                ? "This page is an agent-native workspace — tools are registered and live."
                : "This page is ready — but WebMCP isn't active in this browser."}
            </p>
            <p className="mt-1 text-[12.5px] leading-relaxed text-slate-400">
              {ready
                ? "Open it in ChatGPT's in-app browser or Chrome with the WebMCP flag enabled, and your agent can operate the app like a copilot."
                : "Open in ChatGPT (built-in browser) or Chrome with the WebMCP flag enabled at chrome://flags/#enable-webmcp-testing, then reload."}
            </p>
          </div>
        </div>
      </Card>

      <Card className="p-4">
        <SectionLabel className="mb-3">Imperative API tools ({TOOL_DEFS.length})</SectionLabel>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-slate-800 text-[11px] uppercase tracking-wider text-slate-500">
                <th className="py-2 pr-3">Tool</th>
                <th className="py-2 pr-3">Access</th>
                <th className="py-2 pr-3">What it does</th>
                <th className="py-2">Output</th>
              </tr>
            </thead>
            <tbody>
              {TOOL_DEFS.map((t) => (
                <tr key={t.name} className="border-b border-slate-800/60 align-top">
                  <td className="py-2.5 pr-3">
                    <code className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[12px] text-indigo-300">
                      {t.name}
                    </code>
                  </td>
                  <td className="py-2.5 pr-3">
                    {t.readOnly ? (
                      <Badge tone="sky">readOnly</Badge>
                    ) : (
                      <Badge tone="amber">writes · approval staged</Badge>
                    )}
                  </td>
                  <td className="py-2.5 pr-3 text-[12.5px] text-slate-300">{t.description}</td>
                  <td className="py-2.5 text-[11.5px] text-slate-500">
                    {t.params.length
                      ? t.params.map((p) => (
                          <span key={p.name} className="mr-3 block">
                            <em className="not-italic text-slate-400">{p.name}</em> ({p.type}) —{" "}
                            {p.description}
                          </span>
                        ))
                      : "none"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="p-4">
          <SectionLabel className="mb-2">Declarative API (form)</SectionLabel>
          <p className="mb-2 text-[12.5px] leading-relaxed text-slate-400">
            The application form in each job workspace is also registered as a
            tool using HTML annotations — no <code className="font-mono text-[11px]">toolautosubmit</code>,
            so an agent can pre-fill it but a human always reviews and submits.
          </p>
          <pre className="overflow-x-auto rounded-lg bg-slate-950 p-3 text-[11px] leading-relaxed text-slate-400">
{`<form
  toolname="submit_application"
  tooldescription="Submit your reviewed
    application for the selected job."
>
  <input name="fullName"
    toolparamdescription="Applicant full name" />
  <input name="email"
    toolparamdescription="Contact email" />
  ...
</form>`}
          </pre>
        </Card>

        <Card className="p-4">
          <SectionLabel className="mb-2">Security posture</SectionLabel>
          <ul className="space-y-2 text-[12.5px] leading-relaxed text-slate-400">
            <li>· Every state-changing tool <strong className="text-slate-200">stages</strong> the change and requires the human to explicitly approve it in the Agent Activity feed.</li>
            <li>· <code className="rounded bg-slate-800 px-1 py-0.5 font-mono text-[11px] text-indigo-300">readOnlyHint</code> is set on read-only tools so agents don't prompt for pointless confirmations.</li>
            <li>· <code className="rounded bg-slate-800 px-1 py-0.5 font-mono text-[11px] text-indigo-300">untrustedContentHint</code> is set on tools that pass user text, like notes.</li>
            <li>· The declarative form keeps <code className="rounded bg-slate-800 px-1 py-0.5 font-mono text-[11px] text-indigo-300">toolautosubmit</code> off so a person always owns the final submit.</li>
          </ul>
        </Card>
      </div>
    </div>
  );
}
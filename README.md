# ApplyFlow — Agent-Native Job Search Workspace

Built for **The WebMCP Challenge** (10 days of exploring what's possible with WebMCP).

ApplyFlow is a job-search workspace designed for **people and AI agents to use it
together on the same live page, in the same session**. A person hunts for roles
the usual way — browsing, filtering, editing documents — while an agent operates
the exact same app through WebMCP tools: it searches and scores jobs, drafts
tailored cover letters, moves applications through a pipeline, and attaches
notes. **Every state-changing action the agent takes is staged and must be
approved by the human** in a shared Agent Activity feed.

This is the collaboration model the agent-native web is heading toward: the
agent does the tedious work, the human keeps ownership and control, and both can
see and react to everything in real time.

## Why this is a strong WebMCP fit

WebMCP exists so websites can stop forcing agents to guess their way through a
UI. ApplyFlow leans on both halves of the API:

| Capability | WebMCP mechanism |
| --- | --- |
| Searching, filtering, scoring jobs | Imperative tools (`list_jobs`, `score_cv_match`) with `readOnlyHint` |
| Reading the pipeline | `get_application_overview`, `get_job_details` |
| Staging changes for human approval | Write tools (`create_application`, `update_application_status`, `draft_cover_letter`, `tailor_cv_highlights`, `add_note`) that stage a **pending action** instead of mutating state |
| Agent fills but a human submits | Declarative `<form toolname="submit_application">` (no `toolautosubmit`) |
| Editing co-created documents | The cover letter / CV highlights live in one shared editor both parties mutate |

Before WebMCP this workflow was not really possible: a chat agent could not
reliably operate a complex SPA, and a raw MCP server could not render into the
same interactive document the person is using. With WebMCP, the agent calls one
tool and the result appears live in the document the human is already looking
at — and the human clicks **Approve** or **Dismiss**.

## The tools this page registers

All registered with `document.modelContext.registerTool`:

- `list_jobs` · `get_job_details` · `score_cv_match` · `get_application_overview` (read-only)
- `create_application` · `update_application_status` · `draft_cover_letter` · `tailor_cv_highlights` · `add_note` (write, staged for approval)
- Declarative form tool: `submit_application` (via `toolname` / `tooldescription` / `toolparamdescription` attributes)

## Try it

1. **Human mode** — open the app, browse to a job, hit “Draft letter” or “Apply now”.
2. **Agent mode (needed for the hackathon demo)** — open the deployed app inside
   ChatGPT’s in-app browser (WebMCP works out of the box), or in Google Chrome
   with the WebMCP flag enabled:
   - `chrome://flags/#enable-webmcp-testing` → **Enabled** → relaunch.
   - Install the [Model Context Tool Inspector](https://chromewebstore.google.com/detail/model-context-tool-inspec/gbpdfapgefenggkahomfgkhfehlcenpd) extension to watch tools fire.
3. Ask the agent something like:
   > “Find me remote jobs offering visa sponsorship that match my profile, then
   > draft a conversational cover letter for the best one.”
   - The agent calls `list_jobs` → `score_cv_match` → `draft_cover_letter`. The
     draft lands in the shared editor, a pending action appears in the feed, and
     **only you** click Approve.
   - Next: “Apply to it and move it to interview stage.” Watch the staged
     actions and approve them.

> Want ChatGPT/Codex to build something like this for you? Everything here is
> also a reference implementation of the imperative + declarative WebMCP APIs.

## Run it locally

```bash
npm install
npm run dev
# open http://localhost:3000
```

Production build:

```bash
npm run build
npm run start
```

No API keys or backend required — app state lives in `localStorage`
(`applyflow:v1`), so the whole product runs as a static deploy on any of the
challenge’s supported platforms (Vercel, Cloudflare, Netlify, Render…). The
seed data includes realistic job postings and an editable profile.

## Project structure

```
src/
  app/            Next.js App Router entry (layout, page)
  components/     Header, JobBoard, JobWorkspace, ActivityFeed, Tracker,
                  DocsHub, WebmcpPanel, ui primitives, icons
  lib/
    types.ts      Domain model (jobs, applications, drafts, pending actions)
    seed.ts       Seed data + default state
    store.tsx     Reducer/context store with localStorage persistence and a
                  bridge that WebMCP tool handlers call into
    match.ts      Deterministic CV↔job scoring
    coverletter.ts Template engine for tailored letters & CV highlights
    webmcp.ts     Imperative WebMCP tool registration + security hints
```

## Security notes (WebMCP best practice)

- All write tools **stage** pending actions; nothing mutates until a human approves.
- `readOnlyHint: true` on read-only tools.
- `untrustedContentHint: true` on tools that pass free-text input (`add_note`).
- Declarative application form intentionally omits `toolautosubmit` so a human
  always owns the final submission.

## License

[MIT](LICENSE)
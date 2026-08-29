import { computeMatch } from "./match";
import { buildCoverLetter, buildHighlights } from "./coverletter";
import type { Tone } from "./coverletter";
import { statusLabel } from "./match";
import { storeBridge } from "./store";
import type { ApplicationStatus, PendingAction } from "./types";

export interface ToolDef {
  name: string;
  description: string;
  readOnly: boolean;
  params: { name: string; type: string; description: string }[];
}

export const TOOL_DEFS: ToolDef[] = [
  {
    name: "list_jobs",
    description: "Search and filter the job board. Returns job summaries with their CV match scores.",
    readOnly: true,
    params: [
      { name: "query", type: "string", description: "Free-text search across title, company and skills." },
      { name: "location", type: "string", description: "Match on location string, e.g. Sydney or Remote." },
      { name: "remoteOnly", type: "boolean", description: "Only remote roles." },
      { name: "visaSponsoredOnly", type: "boolean", description: "Only roles offering visa sponsorship." },
    ],
  },
  {
    name: "get_job_details",
    description: "Get the full job posting plus current application status for a specific job id.",
    readOnly: true,
    params: [{ name: "jobId", type: "string", description: "Job id, e.g. job-acct-1." }],
  },
  {
    name: "score_cv_match",
    description: "Score how well the user's profile matches a job. Returns a 0-99 score, matched and missing skills.",
    readOnly: true,
    params: [{ name: "jobId", type: "string", description: "Job id." }],
  },
  {
    name: "get_application_overview",
    description: "Summary of every application and where it sits in the pipeline (saved, applied, interview, offer, rejected, withdrawn).",
    readOnly: true,
    params: [],
  },
  {
    name: "create_application",
    description: "Submit an application for a job. Staged for the human to review and approve before it lands.",
    readOnly: false,
    params: [{ name: "jobId", type: "string", description: "Job id to apply to." }],
  },
  {
    name: "update_application_status",
    description: "Move an application to a new pipeline stage. Staged for human approval.",
    readOnly: false,
    params: [
      { name: "jobId", type: "string", description: "Job id." },
      {
        name: "to",
        type: "string",
        description: "New status: saved, applied, interview, offer, rejected, withdrawn.",
      },
    ],
  },
  {
    name: "draft_cover_letter",
    description: "Generate a tailored cover letter draft for a job and place it in the shared document editor. Staged for human approval.",
    readOnly: false,
    params: [
      { name: "jobId", type: "string", description: "Job id." },
      {
        name: "tone",
        type: "string",
        description: "professional, conversational or concise. Default professional.",
      },
    ],
  },
  {
    name: "tailor_cv_highlights",
    description: "Generate CV bullet points tailored to a job and place them in the shared document editor. Staged for human approval.",
    readOnly: false,
    params: [{ name: "jobId", type: "string", description: "Job id." }],
  },
  {
    name: "add_note",
    description: "Attach a note to an application. Staged for human approval.",
    readOnly: false,
    params: [
      { name: "jobId", type: "string", description: "Job id." },
      { name: "note", type: "string", description: "The note text." },
    ],
  },
];

declare global {
  interface Window {
    modelContext?: {
      registerTool: (
        tool: Record<string, unknown>,
        options?: { signal?: AbortSignal; exposedTo?: string[] }
      ) => Promise<void>;
    };
  }
  interface WindowEventMap {
    toolactivated: Event;
    toolcancel: Event;
  }
}

type ValidStatus = ApplicationStatus;

const STATUSES: ValidStatus[] = ["saved", "applied", "interview", "offer", "rejected", "withdrawn"];

function makeId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return "id-" + Math.random().toString(36).slice(2);
}

function say(text: string): string {
  return text;
}

let registered = false;

export function webmcpAvailable(): boolean {
  return typeof window !== "undefined" && !!window.modelContext;
}

function register(
  mc: NonNullable<Window["modelContext"]>,
  tool: Record<string, unknown>,
  controllers: AbortController[]
): void {
  const controller = new AbortController();
  controllers.push(controller);
  void mc.registerTool(tool, { signal: controller.signal });
}

export function registerWebmcpTools(): void {
  if (typeof window === "undefined" || !window.modelContext || registered) return;
  registered = true;
  const mc = window.modelContext;
  const controllers: AbortController[] = [];

  const stage = (pending: PendingAction) =>
    storeBridge.dispatch({ type: "stage", pending });

  register(mc, {
      name: "list_jobs",
      description:
        "Search and filter the job board. Returns job summaries (id, title, company, location, remote, salary, visa sponsorship, posted days ago) with their CV match scores.",
      inputSchema: {
        type: "object",
        properties: {
          query: { type: "string", description: "Free-text search." },
          location: { type: "string", description: "Location match, e.g. Sydney or Remote." },
          remoteOnly: { type: "boolean", description: "Only remote roles." },
          visaSponsoredOnly: { type: "boolean", description: "Only roles offering visa sponsorship." },
        },
      },
      execute: async (input: { query?: string; location?: string; remoteOnly?: boolean; visaSponsoredOnly?: boolean }) => {
        const state = storeBridge.getState();
        const q = (input.query ?? "").toLowerCase().trim();
        const loc = (input.location ?? "").toLowerCase().trim();
        let jobs = state.jobs;
        if (q) {
          jobs = jobs.filter((j) =>
            `${j.title} ${j.company} ${j.skills.join(" ")}`.toLowerCase().includes(q)
          );
        }
        if (loc) jobs = jobs.filter((j) => j.location.toLowerCase().includes(loc));
        if (input.remoteOnly) jobs = jobs.filter((j) => j.remote);
        if (input.visaSponsoredOnly) jobs = jobs.filter((j) => j.visaSponsored);
        const out = jobs.map((j) => {
          const m = computeMatch(j, state.profile);
          return {
            id: j.id,
            title: j.title,
            company: j.company,
            location: j.location,
            remote: j.remote,
            salary: j.salary,
            visaSponsored: j.visaSponsored,
            postedDaysAgo: j.postedDaysAgo,
            matchScore: m.score,
          };
        });
        return say(
          out.length
            ? "Jobs: " + JSON.stringify(out)
            : "No jobs matched your filters. Try fewer terms."
        );
      },
    },
    controllers
  );

  register(
    mc,
    {
      name: "get_job_details",
      description: "Return the full job posting and its current application status, with job id.",
      inputSchema: {
        type: "object",
        properties: {
          jobId: { type: "string", description: "Job id, e.g. job-acct-1." },
        },
        required: ["jobId"],
      },
      execute: async (input: { jobId: string }) => {
        const state = storeBridge.getState();
        const job = state.jobs.find((j) => j.id === input.jobId);
        if (!job) return "No job found with id " + input.jobId;
        const app = state.applications.find((a) => a.jobId === job.id);
        return say(
          JSON.stringify({
            ...job,
            applicationStatus: app ? statusLabel(app.status) : "no application yet",
          })
        );
      },
    },
    controllers
  );

  register(
    mc,
    {
      name: "score_cv_match",
      description:
        "Score how well the user's profile matches a job (0-99). Lists matched skills and missing skills so you can tailor covering documents.",
      inputSchema: {
        type: "object",
        properties: { jobId: { type: "string", description: "Job id." } },
        required: ["jobId"],
      },
      annotations: { readOnlyHint: true },
      execute: async (input: { jobId: string }) => {
        const state = storeBridge.getState();
        const job = state.jobs.find((j) => j.id === input.jobId);
        if (!job) return "No job found with id " + input.jobId;
        const m = computeMatch(job, state.profile);
        return say(
          `Match score ${m.score}/99 for ${job.title} at ${job.company}. ` +
            `Matched skills: ${m.matched.length ? m.matched.join(", ") : "none"}. ` +
            `Missing skills to address in the cover letter: ${m.missing.length ? m.missing.join(", ") : "none"}.`
        );
      },
    },
    controllers
  );

  register(
    mc,
    {
      name: "get_application_overview",
      description: "Return every job application and its pipeline status (saved, applied, interview, offer, rejected, withdrawn).",
      inputSchema: { type: "object", properties: {} },
      annotations: { readOnlyHint: true },
      execute: async () => {
        const state = storeBridge.getState();
        const rows = state.applications.map((a) => {
          const job = state.jobs.find((j) => j.id === a.jobId);
          return {
            job: job ? `${job.title} at ${job.company}` : a.jobId,
            status: statusLabel(a.status),
            notes: a.notes,
          };
        });
        return say(
          rows.length
            ? "Applications: " + JSON.stringify(rows)
            : "No applications yet. You can create one with create_application."
        );
      },
    },
    controllers
  );

  register(
    mc,
    {
      name: "create_application",
      description:
        "Submit an application for a job. The change is staged and the human must review and approve it in the interface, so explain that clearly to the user.",
      inputSchema: {
        type: "object",
        properties: { jobId: { type: "string", description: "Job id, e.g. job-acct-1." } },
        required: ["jobId"],
      },
      annotations: { readOnlyHint: false },
      execute: async (input: { jobId: string }) => {
        const state = storeBridge.getState();
        const job = state.jobs.find((j) => j.id === input.jobId);
        if (!job) return "No job found with id " + input.jobId;
        if (state.applications.some((a) => a.jobId === job.id)) {
          return "This job already has an application. Nothing staged.";
        }
        stage({
          kind: "create_application",
          id: makeId(),
          jobId: job.id,
          timestamp: Date.now(),
          summary: `Apply to "${job.title}" at ${job.company}.`,
        });
        return say(
          `Staged for approval: application for "${job.title}" at ${job.company}. ` +
            "Tell the user to review and click Approve in the Agent Activity feed."
        );
      },
    },
    controllers
  );

  register(
    mc,
    {
      name: "update_application_status",
      description:
        "Move an application to a new pipeline stage (saved, applied, interview, offer, rejected, withdrawn). Staged for human approval.",
      inputSchema: {
        type: "object",
        properties: {
          jobId: { type: "string", description: "Job id." },
          to: {
            type: "string",
            enum: STATUSES,
            description: "New pipeline status.",
          },
        },
        required: ["jobId", "to"],
      },
      annotations: { readOnlyHint: false },
      execute: async (input: { jobId: string; to: string }) => {
        const state = storeBridge.getState();
        const job = state.jobs.find((j) => j.id === input.jobId);
        if (!job) return "No job found with id " + input.jobId;
        if (!STATUSES.includes(input.to as ValidStatus)) {
          return "Invalid status. Use one of: " + STATUSES.join(", ");
        }
        const current = state.applications.find((a) => a.jobId === job.id);
        const from = current ? current.status : "saved";
        if (from === input.to) return "Application is already " + input.to + ".";
        stage({
          kind: "update_status",
          id: makeId(),
          jobId: job.id,
          from,
          to: input.to as ValidStatus,
          timestamp: Date.now(),
          summary: `Move "${job.title}" from ${statusLabel(from)} to ${statusLabel(input.to)}.`,
        });
        return say(
          `Staged for approval: move "${job.title}" to ${statusLabel(input.to)}. ` +
            "The user must approve it in the Agent Activity feed."
        );
      },
    },
    controllers
  );

  register(
    mc,
    {
      name: "draft_cover_letter",
      description:
        "Write a tailored cover letter for a job into the shared document editor. Staged for human approval. Choose tone: professional, conversational or concise.",
      inputSchema: {
        type: "object",
        properties: {
          jobId: { type: "string", description: "Job id." },
          tone: { type: "string", enum: ["professional", "conversational", "concise"], description: "Writing tone." },
        },
        required: ["jobId"],
      },
      annotations: { readOnlyHint: false },
      execute: async (input: { jobId: string; tone?: string }) => {
        const state = storeBridge.getState();
        const job = state.jobs.find((j) => j.id === input.jobId);
        if (!job) return "No job found with id " + input.jobId;
        const tone = (input.tone ?? "professional") as Tone;
        const m = computeMatch(job, state.profile);
        const text = buildCoverLetter(job, state.profile, m, tone);
        stage({
          kind: "set_cover_letter",
          id: makeId(),
          jobId: job.id,
          text,
          timestamp: Date.now(),
          summary: `Draft a ${tone} cover letter for "${job.title}" at ${job.company}.`,
        });
        return say(
          `Draft cover letter staged for approval (${tone}). Preview: "${text.slice(0, 160)}…". ` +
            "Once the user approves it, it lands in the shared editor where they can edit it."
        );
      },
    },
    controllers
  );

  register(
    mc,
    {
      name: "tailor_cv_highlights",
      description:
        "Generate CV bullet points tuned to a job posting and place them in the shared document editor. Staged for human approval.",
      inputSchema: {
        type: "object",
        properties: { jobId: { type: "string", description: "Job id." } },
        required: ["jobId"],
      },
      annotations: { readOnlyHint: false },
      execute: async (input: { jobId: string }) => {
        const state = storeBridge.getState();
        const job = state.jobs.find((j) => j.id === input.jobId);
        if (!job) return "No job found with id " + input.jobId;
        const m = computeMatch(job, state.profile);
        const items = buildHighlights(job, state.profile, m);
        stage({
          kind: "set_highlights",
          id: makeId(),
          jobId: job.id,
          items,
          timestamp: Date.now(),
          summary: `Tailor CV highlights for "${job.title}" at ${job.company}.`,
        });
        return say(
          `CV highlights staged for approval: ${items.length} bullets for "${job.title}". ` +
            "Approve them in the Agent Activity feed to place them into the document editor."
        );
      },
    },
    controllers
  );

  register(
    mc,
    {
      name: "add_note",
      description: "Attach a short note to an application. Staged for human approval.",
      inputSchema: {
        type: "object",
        properties: {
          jobId: { type: "string", description: "Job id." },
          note: { type: "string", description: "Note text, e.g. a deadline or contact name." },
        },
        required: ["jobId", "note"],
      },
      annotations: { readOnlyHint: false, untrustedContentHint: true },
      execute: async (input: { jobId: string; note: string }) => {
        const state = storeBridge.getState();
        const job = state.jobs.find((j) => j.id === input.jobId);
        if (!job) return "No job found with id " + input.jobId;
        const note = input.note.trim();
        if (!note) return "Note is empty. Nothing staged.";
        stage({
          kind: "add_note",
          id: makeId(),
          jobId: job.id,
          text: note,
          timestamp: Date.now(),
          summary: `Add note to "${job.title}": "${note.slice(0, 100)}".`,
        });
        return say(
          `Note staged for approval on "${job.title}". The user approves it to attach it to the application.`
        );
      },
    },
    controllers
  );

  window.addEventListener("toolactivated", (e) => {
    const toolName = (e as Event & { toolName?: string }).toolName;
    const activeJobId = storeBridge.getState().activeJobId;
    if (!activeJobId) return;
    storeBridge.dispatch({
      type: "stage",
      pending: {
        kind: "add_note",
        id: makeId(),
        jobId: activeJobId,
        text: `[auto] Agent pre-filled the application form (${toolName ?? "submit_application"}).`,
        timestamp: Date.now(),
        summary: "Agent pre-filled the application form on the page.",
      },
    });
  });
}
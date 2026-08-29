"use client";

import {
  createContext,
  useContext,
  useEffect,
  useReducer,
  useRef,
} from "react";
import type { ReactNode } from "react";
import type { Action, AppState, PendingAction } from "./types";
import { APP_VERSION, seedState } from "./seed";

const STORAGE_KEY = "applyflow:v" + APP_VERSION;

export interface StoreApi {
  getState: () => AppState;
  dispatch: (action: Action) => void;
}

export const storeBridge: StoreApi = {
  getState: () => seedState(),
  dispatch: () => undefined,
};

function makeId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return "id-" + Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export function describePending(action: PendingAction): string {
  switch (action.kind) {
    case "create_application":
      return action.summary;
    case "update_status":
      return action.summary;
    case "set_cover_letter":
      return action.summary;
    case "set_highlights":
      return action.summary;
    case "add_note":
      return action.summary;
  }
}

function logActivity(
  activities: AppState["activities"],
  kind: AppState["activities"][number]["kind"],
  title: string,
  detail: string,
  jobId?: string,
  tool?: string
): AppState["activities"] {
  return [
    {
      id: makeId(),
      kind,
      agent: kind === "tool",
      title,
      detail,
      timestamp: Date.now(),
      jobId,
      tool,
    },
    ...activities,
  ].slice(0, 200);
}

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case "hydrate":
      return action.state;
    case "set_tab":
      return { ...state, tab: action.tab };
    case "select_job":
      return { ...state, activeJobId: action.jobId, tab: "board" };
    case "update_profile":
      return { ...state, profile: action.profile };
    case "apply_now": {
      if (state.applications.some((a) => a.jobId === action.jobId)) {
        return {
          ...state,
          activities: logActivity(
            state.activities,
            "system",
            "Already applied",
            "An application already exists for this job.",
            action.jobId
          ),
        };
      }
      const app = {
        jobId: action.jobId,
        status: "applied" as const,
        appliedAt: Date.now(),
        notes: [] as string[],
        lastActivity: Date.now(),
      };
      return {
        ...state,
        applications: [...state.applications, app],
        activities: logActivity(
          state.activities,
          "human",
          action.jobId === state.activeJobId
            ? "You applied"
            : "Application created",
          "The application was submitted and added to your tracker.",
          action.jobId
        ),
      };
    }
    case "set_status": {
      const job = state.jobs.find((j) => j.id === action.jobId);
      const title = job ? job.title : "Job";
      const has = state.applications.some((a) => a.jobId === action.jobId);
      let applications = state.applications;
      if (!has) {
        applications = [
          ...applications,
          {
            jobId: action.jobId,
            status: action.to,
            appliedAt: Date.now(),
            notes: [],
            lastActivity: Date.now(),
          },
        ];
      } else {
        applications = applications.map((a) =>
          a.jobId === action.jobId
            ? { ...a, status: action.to, lastActivity: Date.now() }
            : a
        );
      }
      return {
        ...state,
        applications,
        activities: logActivity(
          state.activities,
          "human",
          "Status updated",
          `"${title}" moved by you.`,
          action.jobId
        ),
      };
    }
    case "add_note": {
      const text = action.text.trim();
      if (!text) return state;
      return {
        ...state,
        applications: state.applications.map((a) =>
          a.jobId === action.jobId
            ? {
                ...a,
                notes: [...a.notes, text],
                lastActivity: Date.now(),
              }
            : a
        ),
        activities: logActivity(
          state.activities,
          "human",
          "Note added",
          `"${text.slice(0, 120)}"`,
          action.jobId
        ),
      };
    }
    case "set_cover_letter": {
      const existing = state.drafts.some((d) => d.jobId === action.jobId);
      const drafts = existing
        ? state.drafts.map((d) =>
            d.jobId === action.jobId ? { ...d, coverLetter: action.text } : d
          )
        : [...state.drafts, { jobId: action.jobId, coverLetter: action.text, highlights: [] }];
      return {
        ...state,
        drafts,
        activities: logActivity(
          state.activities,
          "human",
          "Cover letter updated",
          "Edited in the shared document editor.",
          action.jobId
        ),
      };
    }
    case "set_highlights": {
      const existing = state.drafts.some((d) => d.jobId === action.jobId);
      const drafts = existing
        ? state.drafts.map((d) =>
            d.jobId === action.jobId ? { ...d, highlights: action.items } : d
          )
        : [...state.drafts, { jobId: action.jobId, coverLetter: "", highlights: action.items }];
      return {
        ...state,
        drafts,
        activities: logActivity(
          state.activities,
          "human",
          "CV highlights updated",
          "Bullets edited in the shared document editor.",
          action.jobId
        ),
      };
    }
    case "stage": {
      const summary = describePending(action.pending);
      return {
        ...state,
        pending: [...state.pending, action.pending],
        activities: logActivity(
          state.activities,
          "tool",
          "Agent action requested",
          `${summary} — awaiting your approval.`,
          action.pending.jobId,
          action.pending.kind
        ),
      };
    }
    case "approve": {
      const pending = state.pending.find((p) => p.id === action.id);
      if (!pending) return state;

      let next: AppState = { ...state, pending: state.pending.filter((p) => p.id !== action.id) };

      switch (pending.kind) {
        case "create_application": {
          if (!next.applications.some((a) => a.jobId === pending.jobId)) {
            next.applications = [
              ...next.applications,
              {
                jobId: pending.jobId,
                status: "applied",
                appliedAt: Date.now(),
                notes: [],
                lastActivity: Date.now(),
              },
            ];
          }
          break;
        }
        case "update_status": {
          const job = next.jobs.find((j) => j.id === pending.jobId);
          if (job) {
            const exists = next.applications.some((a) => a.jobId === pending.jobId);
            if (exists) {
              next.applications = next.applications.map((a) =>
                a.jobId === pending.jobId
                  ? { ...a, status: pending.to, lastActivity: Date.now() }
                  : a
              );
            } else {
              next.applications = [
                ...next.applications,
                {
                  jobId: pending.jobId,
                  status: pending.to,
                  appliedAt: Date.now(),
                  notes: [],
                  lastActivity: Date.now(),
                },
              ];
            }
          }
          break;
        }
        case "set_cover_letter": {
          const existing = next.drafts.some((d) => d.jobId === pending.jobId);
          next.drafts = existing
            ? next.drafts.map((d) =>
                d.jobId === pending.jobId ? { ...d, coverLetter: pending.text } : d
              )
            : [
                ...next.drafts,
                {
                  jobId: pending.jobId,
                  coverLetter: pending.text,
                  highlights: [],
                },
              ];
          break;
        }
        case "set_highlights": {
          const existing = next.drafts.some((d) => d.jobId === pending.jobId);
          next.drafts = existing
            ? next.drafts.map((d) =>
                d.jobId === pending.jobId ? { ...d, highlights: pending.items } : d
              )
            : [
                ...next.drafts,
                {
                  jobId: pending.jobId,
                  coverLetter: "",
                  highlights: pending.items,
                },
              ];
          break;
        }
        case "add_note": {
          next.applications = next.applications.map((a) =>
            a.jobId === pending.jobId
              ? {
                  ...a,
                  notes: [...a.notes, pending.text],
                  lastActivity: Date.now(),
                }
              : a
          );
          break;
        }
      }

      next.activities = logActivity(
        next.activities,
        "approved",
        "Agent action approved",
        describePending(pending),
        pending.jobId,
        pending.kind
      );
      return next;
    }
    case "dismiss": {
      const pending = state.pending.find((p) => p.id === action.id);
      if (!pending) return state;
      return {
        ...state,
        pending: state.pending.filter((p) => p.id !== action.id),
        activities: logActivity(
          state.activities,
          "dismissed",
          "Agent action dismissed",
          describePending(pending),
          pending.jobId,
          pending.kind
        ),
      };
    }
    case "reset": {
      return { ...seedState(), activities: logActivity([], "system", "Workspace reset", "Fresh state restored.", undefined) };
    }
    default:
      return state;
  }
}

const StateContext = createContext<AppState | null>(null);
const DispatchContext = createContext<((action: Action) => void) | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, seedState);
  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    storeBridge.getState = () => stateRef.current;
    storeBridge.dispatch = dispatch;
  });

  useEffect(() => {
    storeBridge.getState = () => stateRef.current;
    storeBridge.dispatch = dispatch;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { v: number; state: AppState };
        if (parsed.v === APP_VERSION && parsed.state) {
          storeBridge.dispatch({ type: "hydrate", state: parsed.state });
        }
      }
    } catch {
      // ignore corrupt storage
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ v: APP_VERSION, state }));
    } catch {
      // storage may be unavailable
    }
  }, [state]);

  return (
    <StateContext.Provider value={state}>
      <DispatchContext.Provider value={dispatch}>
        {children}
      </DispatchContext.Provider>
    </StateContext.Provider>
  );
}

export function useAppState(): AppState {
  const state = useContext(StateContext);
  if (!state) throw new Error("useAppState must be used within AppProvider");
  return state;
}

export function useDispatch(): (action: Action) => void {
  const dispatch = useContext(DispatchContext);
  if (!dispatch) throw new Error("useDispatch must be used within AppProvider");
  return dispatch;
}
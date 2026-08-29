export type ApplicationStatus =
  | "saved"
  | "applied"
  | "interview"
  | "offer"
  | "rejected"
  | "withdrawn";

export type Tab = "board" | "tracker" | "docs" | "webmcp";

export interface Job {
  id: string;
  title: string;
  company: string;
  location: string;
  remote: boolean;
  salary: string;
  employmentType: string;
  visaSponsored: boolean;
  skills: string[];
  description: string;
  postedDaysAgo: number;
  url: string;
}

export interface Experience {
  role: string;
  company: string;
  years: string;
  points: string[];
}

export interface Profile {
  name: string;
  email: string;
  phone: string;
  title: string;
  summary: string;
  skills: string[];
  experience: Experience[];
  education: string;
}

export interface Application {
  jobId: string;
  status: ApplicationStatus;
  appliedAt: number;
  notes: string[];
  lastActivity: number;
}

export interface DraftDoc {
  jobId: string;
  coverLetter: string;
  highlights: string[];
}

export type ActivityKind =
  | "tool"
  | "system"
  | "human"
  | "approved"
  | "dismissed";

export interface ActivityItem {
  id: string;
  kind: ActivityKind;
  agent: boolean;
  title: string;
  detail: string;
  timestamp: number;
  tool?: string;
  jobId?: string;
}

export interface PendingCreateApplication {
  kind: "create_application";
  id: string;
  jobId: string;
  summary: string;
  timestamp: number;
}

export interface PendingUpdateStatus {
  kind: "update_status";
  id: string;
  jobId: string;
  from: ApplicationStatus;
  to: ApplicationStatus;
  summary: string;
  timestamp: number;
}

export interface PendingSetCoverLetter {
  kind: "set_cover_letter";
  id: string;
  jobId: string;
  text: string;
  summary: string;
  timestamp: number;
}

export interface PendingSetHighlights {
  kind: "set_highlights";
  id: string;
  jobId: string;
  items: string[];
  summary: string;
  timestamp: number;
}

export interface PendingAddNote {
  kind: "add_note";
  id: string;
  jobId: string;
  text: string;
  summary: string;
  timestamp: number;
}

export type PendingAction =
  | PendingCreateApplication
  | PendingUpdateStatus
  | PendingSetCoverLetter
  | PendingSetHighlights
  | PendingAddNote;

export interface AppState {
  tab: Tab;
  profile: Profile;
  jobs: Job[];
  applications: Application[];
  drafts: DraftDoc[];
  activities: ActivityItem[];
  pending: PendingAction[];
  activeJobId: string | null;
}

export type Action =
  | { type: "hydrate"; state: AppState }
  | { type: "set_tab"; tab: Tab }
  | { type: "select_job"; jobId: string | null }
  | { type: "update_profile"; profile: Profile }
  | { type: "apply_now"; jobId: string }
  | { type: "set_status"; jobId: string; to: ApplicationStatus }
  | { type: "add_note"; jobId: string; text: string }
  | { type: "set_cover_letter"; jobId: string; text: string }
  | { type: "set_highlights"; jobId: string; items: string[] }
  | { type: "stage"; pending: PendingAction }
  | { type: "approve"; id: string }
  | { type: "dismiss"; id: string }
  | { type: "reset" };
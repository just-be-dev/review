export interface PRInfo {
  number: number;
  title: string;
  body: string;
  author: { login: string };
  state: string;
  baseRefName: string;
  headRefName: string;
  headRefOid: string;
  url: string;
}

export interface PRFile {
  path: string;
  additions: number;
  deletions: number;
  status: string; // "added" | "removed" | "modified" | "renamed" | "copied"
}

export interface DiffHunk {
  header: string;
  oldStart: number;
  oldCount: number;
  newStart: number;
  newCount: number;
  lines: DiffLine[];
}

export interface DiffLine {
  type: "add" | "remove" | "context";
  content: string;
  oldLineNumber?: number;
  newLineNumber?: number;
}

export interface FileDiff {
  oldPath: string;
  newPath: string;
  status: string;
  hunks: DiffHunk[];
  rawDiff: string;
}

export interface ReviewComment {
  id: number;
  body: string;
  path: string;
  line: number | null;
  original_line: number | null;
  side: string;
  diff_hunk: string;
  user: { login: string };
  created_at: string;
  updated_at: string;
  in_reply_to_id?: number;
}

export interface IssueComment {
  id: number;
  body: string;
  user: { login: string };
  created_at: string;
  updated_at: string;
}

export interface RepoInfo {
  owner: string;
  name: string;
}

export interface PRListItem {
  number: number;
  title: string;
  author: { login: string };
  state: string;
  labels: { name: string; color: string }[];
  isDraft: boolean;
  createdAt: string;
  updatedAt: string;
  url: string;
  assignees: { login: string }[];
  reviewRequests: { login: string }[];
  repo: string; // "owner/repo" identifier
}

export type Screen = "select" | "review";

export type FilterPreset = "all" | "mine" | "review-requested" | "authored";

export type ViewMode = "diff" | "full";

export type FocusArea = "sidebar" | "main" | "agent";

export interface AppState {
  pr: PRInfo | null;
  files: PRFile[];
  fileDiffs: Map<string, FileDiff>;
  reviewComments: ReviewComment[];
  issueComments: IssueComment[];
  selectedFileIndex: number;
  viewMode: ViewMode;
  focusArea: FocusArea;
  agentPanelOpen: boolean;
  helpVisible: boolean;
  agentResponse: string;
  agentLoading: boolean;
  loading: boolean;
  error: string | null;
}

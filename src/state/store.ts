import { createSignal } from "solid-js";
import type {
  PRInfo,
  PRFile,
  FileDiff,
  ReviewComment,
  IssueComment,
  RepoInfo,
  ViewMode,
  FocusArea,
  Screen,
  PRListItem,
  FilterPreset,
} from "../types.ts";

// Screen routing
export const [screen, setScreen] = createSignal<Screen>("select");

// PR selection state
export const [repos, setRepos] = createSignal<string[]>([]);
export const [prList, setPRList] = createSignal<PRListItem[]>([]);
export const [selectedPRIndex, setSelectedPRIndex] = createSignal(0);
export const [filterPreset, setFilterPreset] = createSignal<FilterPreset>("all");
export const [filterQuery, setFilterQuery] = createSignal("");
export const [filterInputFocused, setFilterInputFocused] = createSignal(false);
export const [prListLoading, setPRListLoading] = createSignal(false);
export const [prListError, setPRListError] = createSignal<string | null>(null);
export const [currentUsername, setCurrentUsername] = createSignal("");

// PR data
export const [pr, setPR] = createSignal<PRInfo | null>(null);
export const [files, setFiles] = createSignal<PRFile[]>([]);
export const [fileDiffs, setFileDiffs] = createSignal<Map<string, FileDiff>>(new Map());
export const [reviewComments, setReviewComments] = createSignal<ReviewComment[]>([]);
export const [issueComments, setIssueComments] = createSignal<IssueComment[]>([]);
export const [repoInfo, setRepoInfo] = createSignal<RepoInfo | null>(null);

// UI state
export const [selectedFileIndex, setSelectedFileIndex] = createSignal(0);
export const [viewMode, setViewMode] = createSignal<ViewMode>("diff");
export const [focusArea, setFocusArea] = createSignal<FocusArea>("sidebar");
export const [agentPanelOpen, setAgentPanelOpen] = createSignal(false);
export const [helpVisible, setHelpVisible] = createSignal(false);

// Interaction state
export const [agentResponse, setAgentResponse] = createSignal("");
export const [agentLoading, setAgentLoading] = createSignal(false);
export const [loading, setLoading] = createSignal(true);
export const [error, setError] = createSignal<string | null>(null);

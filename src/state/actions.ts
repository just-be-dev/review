import {
  setPR,
  setFiles,
  setFileDiffs,
  setReviewComments,
  setIssueComments,
  setRepoInfo,
  setSelectedFileIndex,
  setViewMode,
  setFocusArea,
  setAgentPanelOpen,
  setHelpVisible,
  setLoading,
  setError,
  setScreen,
  setRepos,
  setPRList,
  setSelectedPRIndex,
  setFilterPreset,
  setFilterQuery,
  setFilterInputFocused,
  setPRListLoading,
  setPRListError,
  setCurrentUsername,
  files,
  selectedFileIndex,
  viewMode,
  agentPanelOpen,
  helpVisible,
  pr,
  repoInfo,
  focusArea,
  screen,
  repos,
  filterPreset,
  filterInputFocused,
  selectedPRIndex,
} from "./store.ts";
import { loadPRData, refreshComments } from "../data/pr.ts";
import { fetchPRListFromRepos, getCurrentUsername, detectCurrentRepo } from "../data/pr-list.ts";
import { openInEditor } from "../utils/editor.ts";
import { selectedFile, currentDiff, filteredPRList, selectedPR } from "./derived.ts";
import type { FocusArea, FilterPreset } from "../types.ts";

// --- PR Selection Actions ---

export async function initializeSelect(cliRepos: string[]): Promise<void> {
  setScreen("select");
  setPRListLoading(true);
  setPRListError(null);

  try {
    // Resolve repos: use provided repos or detect current repo
    let resolvedRepos = cliRepos;
    if (resolvedRepos.length === 0) {
      const currentRepo = await detectCurrentRepo();
      resolvedRepos = [currentRepo];
    }
    setRepos(resolvedRepos);

    // Fetch username and PR list in parallel
    const [username] = await Promise.all([
      getCurrentUsername().catch(() => ""),
      loadPRList(resolvedRepos),
    ]);
    setCurrentUsername(username);
  } catch (err) {
    setPRListError(err instanceof Error ? err.message : String(err));
  } finally {
    setPRListLoading(false);
  }
}

export async function loadPRList(repoList?: string[]): Promise<void> {
  const r = repoList ?? repos();
  setPRListLoading(true);
  setPRListError(null);
  try {
    const prs = await fetchPRListFromRepos(r, filterPreset());
    setPRList(prs);
    setSelectedPRIndex(0);
  } catch (err) {
    setPRListError(err instanceof Error ? err.message : String(err));
  } finally {
    setPRListLoading(false);
  }
}

export function setFilterPresetAction(preset: FilterPreset): void {
  setFilterPreset(preset);
  setSelectedPRIndex(0);
  loadPRList();
}

export function selectPRAction(): void {
  const pr = selectedPR();
  if (!pr) return;

  // Transition to review screen
  setScreen("review");
  initializePR(pr.number, pr.repo);
}

export function backToSelect(): void {
  setScreen("select");
  // Clear review state
  setPR(null);
  setFiles([]);
  setFileDiffs(new Map());
  setReviewComments([]);
  setIssueComments([]);
  setRepoInfo(null);
  setSelectedFileIndex(0);
  setViewMode("diff");
  setFocusArea("sidebar");
  setAgentPanelOpen(false);
  setLoading(true);
  setError(null);
}

export function selectNextPR(): void {
  const list = filteredPRList();
  const current = selectedPRIndex();
  if (current < list.length - 1) {
    setSelectedPRIndex(current + 1);
  }
}

export function selectPrevPR(): void {
  const current = selectedPRIndex();
  if (current > 0) {
    setSelectedPRIndex(current - 1);
  }
}

export function setFilterQueryAction(query: string): void {
  setFilterQuery(query);
  setSelectedPRIndex(0);
}

export function toggleFilterInput(): void {
  setFilterInputFocused(!filterInputFocused());
}

// --- PR Review Actions ---

export async function initializePR(prNumber: number, repo?: string): Promise<void> {
  setLoading(true);
  setError(null);
  try {
    const data = await loadPRData(prNumber, repo);
    setPR(data.pr);
    setFiles(data.files);
    setFileDiffs(data.fileDiffs);
    setReviewComments(data.reviewComments);
    setIssueComments(data.issueComments);
    setRepoInfo(data.repoInfo);
  } catch (err) {
    setError(err instanceof Error ? err.message : String(err));
  } finally {
    setLoading(false);
  }
}

export function selectFile(index: number): void {
  const fileList = files();
  if (index >= 0 && index < fileList.length) {
    setSelectedFileIndex(index);
  }
}

export function selectNextFile(): void {
  const fileList = files();
  const current = selectedFileIndex();
  if (current < fileList.length - 1) {
    setSelectedFileIndex(current + 1);
  }
}

export function selectPrevFile(): void {
  const current = selectedFileIndex();
  if (current > 0) {
    setSelectedFileIndex(current - 1);
  }
}

export function toggleViewMode(): void {
  setViewMode(viewMode() === "diff" ? "full" : "diff");
}

export function toggleAgentPanel(): void {
  const isOpen = agentPanelOpen();
  setAgentPanelOpen(!isOpen);
  if (!isOpen) {
    setFocusArea("agent");
  } else if (focusArea() === "agent") {
    setFocusArea("main");
  }
}

export function toggleHelp(): void {
  setHelpVisible(!helpVisible());
}

export function setFocus(area: FocusArea): void {
  setFocusArea(area);
}

export function focusMain(): void {
  setFocusArea("main");
}

export function focusSidebar(): void {
  setFocusArea("sidebar");
}

export async function openCurrentFileInEditor(renderer: { destroy: () => Promise<void> | void }): Promise<void> {
  const file = selectedFile();
  if (!file) return;

  const diff = currentDiff();
  const line = diff?.hunks[0]?.newStart;

  // Suspend renderer before opening editor
  await renderer.destroy();

  await openInEditor(file.path, line);

  // Re-render handled by caller
}

export async function refreshPRComments(): Promise<void> {
  const info = repoInfo();
  const prData = pr();
  if (!info || !prData) return;

  try {
    const data = await refreshComments(info, prData.number);
    setReviewComments(data.reviewComments);
    setIssueComments(data.issueComments);
  } catch {
    // Silently fail on refresh
  }
}

export function handleEscape(): void {
  if (helpVisible()) {
    setHelpVisible(false);
    return;
  }

  if (agentPanelOpen()) {
    setAgentPanelOpen(false);
    setFocusArea("main");
    return;
  }

  if (screen() === "select") {
    if (filterInputFocused()) {
      setFilterInputFocused(false);
      return;
    }
    return;
  }

  // Review screen
  if (focusArea() !== "sidebar") {
    setFocusArea("sidebar");
    return;
  }
  // At sidebar in review mode — go back to select
  backToSelect();
}

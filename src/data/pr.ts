import type { PRInfo, PRFile, FileDiff, ReviewComment, IssueComment, RepoInfo } from "../types.ts";
import {
  fetchPR,
  fetchPRFiles,
  fetchPRDiff,
  fetchReviewComments,
  fetchIssueComments,
  getRepoInfo,
} from "./gh.ts";
import { parseDiff } from "../utils/diff-parser.ts";

export interface PRData {
  pr: PRInfo;
  files: PRFile[];
  fileDiffs: Map<string, FileDiff>;
  reviewComments: ReviewComment[];
  issueComments: IssueComment[];
  repoInfo: RepoInfo;
}

export async function loadPRData(prNumber: number, repo?: string): Promise<PRData> {
  // Fetch repo info first (needed for API calls)
  const repoInfo = await getRepoInfo(repo);

  // Fetch everything in parallel
  const [pr, files, rawDiff, reviewComments, issueComments] = await Promise.all([
    fetchPR(prNumber, repo),
    fetchPRFiles(prNumber, repo),
    fetchPRDiff(prNumber, repo),
    fetchReviewComments(repoInfo.owner, repoInfo.name, prNumber).catch(() => [] as ReviewComment[]),
    fetchIssueComments(repoInfo.owner, repoInfo.name, prNumber).catch(() => [] as IssueComment[]),
  ]);

  // Parse diff into per-file structures
  const parsedDiffs = parseDiff(rawDiff);
  const fileDiffs = new Map<string, FileDiff>();
  for (const diff of parsedDiffs) {
    fileDiffs.set(diff.newPath, diff);
  }

  return { pr, files, fileDiffs, reviewComments, issueComments, repoInfo };
}

export async function refreshComments(
  repoInfo: RepoInfo,
  prNumber: number,
): Promise<{ reviewComments: ReviewComment[]; issueComments: IssueComment[] }> {
  const [reviewComments, issueComments] = await Promise.all([
    fetchReviewComments(repoInfo.owner, repoInfo.name, prNumber).catch(() => [] as ReviewComment[]),
    fetchIssueComments(repoInfo.owner, repoInfo.name, prNumber).catch(() => [] as IssueComment[]),
  ]);
  return { reviewComments, issueComments };
}

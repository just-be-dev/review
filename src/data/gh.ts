import { $ } from "bun";
import type { PRInfo, PRFile, ReviewComment, IssueComment, RepoInfo } from "../types.ts";

export async function fetchPR(prNumber: number, repo?: string): Promise<PRInfo> {
  const args = ["gh", "pr", "view", String(prNumber), "--json", "number,title,body,author,state,baseRefName,headRefName,headRefOid,url"];
  if (repo) args.push("--repo", repo);
  const result = await $`${args}`.text();
  return JSON.parse(result);
}

export async function fetchPRFiles(prNumber: number, repo?: string): Promise<PRFile[]> {
  const args = ["gh", "pr", "view", String(prNumber), "--json", "files"];
  if (repo) args.push("--repo", repo);
  const result = await $`${args}`.text();
  const data = JSON.parse(result);
  return data.files;
}

export async function fetchPRDiff(prNumber: number, repo?: string): Promise<string> {
  const args = ["gh", "pr", "diff", String(prNumber)];
  if (repo) args.push("--repo", repo);
  return $`${args}`.text();
}

export async function fetchReviewComments(
  owner: string,
  repo: string,
  prNumber: number,
): Promise<ReviewComment[]> {
  const result =
    await $`gh api repos/${owner}/${repo}/pulls/${prNumber}/comments --paginate`.text();
  return JSON.parse(result);
}

export async function fetchIssueComments(
  owner: string,
  repo: string,
  prNumber: number,
): Promise<IssueComment[]> {
  const result =
    await $`gh api repos/${owner}/${repo}/issues/${prNumber}/comments --paginate`.text();
  return JSON.parse(result);
}

export async function fetchFileContent(ref: string, path: string): Promise<string> {
  return $`git show ${ref}:${path}`.text();
}

export async function getRepoInfo(repo?: string): Promise<RepoInfo> {
  const args = ["gh", "repo", "view", "--json", "owner,name"];
  if (repo) args.splice(3, 0, repo);
  const result = await $`${args}`.text();
  const data = JSON.parse(result);
  return { owner: data.owner.login, name: data.name };
}

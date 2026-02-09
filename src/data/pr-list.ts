import { $ } from "bun";
import type { PRListItem, FilterPreset } from "../types.ts";

export async function fetchPRList(
  repo: string,
  filter?: FilterPreset,
): Promise<PRListItem[]> {
  const args = [
    "gh", "pr", "list",
    "--repo", repo,
    "--json", "number,title,author,state,labels,isDraft,createdAt,updatedAt,url,assignees,reviewRequests",
    "--limit", "100",
  ];

  switch (filter) {
    case "mine":
      args.push("--assignee", "@me");
      break;
    case "review-requested":
      args.push("--search", "review-requested:@me");
      break;
    case "authored":
      args.push("--author", "@me");
      break;
  }

  const result = await $`${args}`.text();
  const prs: Omit<PRListItem, "repo">[] = JSON.parse(result);
  return prs.map((pr) => ({ ...pr, repo }));
}

export async function fetchPRListFromRepos(
  repos: string[],
  filter?: FilterPreset,
): Promise<PRListItem[]> {
  const results = await Promise.all(
    repos.map((repo) => fetchPRList(repo, filter).catch(() => [] as PRListItem[])),
  );
  return results.flat();
}

export async function getCurrentUsername(): Promise<string> {
  const result = await $`gh api user --jq .login`.text();
  return result.trim();
}

export async function detectCurrentRepo(): Promise<string> {
  const result = await $`gh repo view --json nameWithOwner --jq .nameWithOwner`.text();
  return result.trim();
}

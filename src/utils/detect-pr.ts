import { $ } from "bun";

export async function detectPRNumber(): Promise<number | null> {
  try {
    const result = await $`gh pr view --json number`.text();
    const data = JSON.parse(result);
    return data.number ?? null;
  } catch {
    return null;
  }
}

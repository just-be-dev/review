import { $ } from "bun";

export async function openInEditor(filePath: string, line?: number): Promise<void> {
  const editor = process.env.EDITOR ?? process.env.VISUAL ?? "vi";
  const args = line ? `+${line}` : "";

  // Use quiet mode to avoid shell output interference
  if (args) {
    await $`${editor} ${args} ${filePath}`.quiet();
  } else {
    await $`${editor} ${filePath}`.quiet();
  }
}

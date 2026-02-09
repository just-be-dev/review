import { $ } from "bun";
import { setAgentResponse, setAgentLoading } from "../state/store.ts";
import { selectedFile, currentDiff } from "../state/derived.ts";

export async function askAgent(prompt: string): Promise<void> {
  setAgentLoading(true);
  setAgentResponse("");

  try {
    const file = selectedFile();
    const diff = currentDiff();

    let context = "";
    if (file) {
      context += `File: ${file.path}\n`;
    }
    if (diff && diff.hunks.length > 0) {
      const hunkPreview = diff.hunks
        .map((h) => h.header)
        .join("\n");
      context += `Diff hunks:\n${hunkPreview}\n\n`;
      context += `Full diff:\n${diff.rawDiff}\n\n`;
    }

    const fullPrompt = context
      ? `Context:\n${context}\nQuestion: ${prompt}`
      : prompt;

    const result = await $`claude -p ${fullPrompt}`.text();
    setAgentResponse(result.trim());
  } catch (err) {
    setAgentResponse(`Error: ${err instanceof Error ? err.message : String(err)}`);
  } finally {
    setAgentLoading(false);
  }
}

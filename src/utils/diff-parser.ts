import type { FileDiff, DiffHunk, DiffLine } from "../types.ts";

export function parseDiff(rawDiff: string): FileDiff[] {
  const files: FileDiff[] = [];
  const fileChunks = splitIntoFileChunks(rawDiff);

  for (const chunk of fileChunks) {
    const file = parseFileChunk(chunk);
    if (file) files.push(file);
  }

  return files;
}

function splitIntoFileChunks(rawDiff: string): string[] {
  const chunks: string[] = [];
  const lines = rawDiff.split("\n");
  let currentChunk: string[] = [];

  for (const line of lines) {
    if (line.startsWith("diff --git ") && currentChunk.length > 0) {
      chunks.push(currentChunk.join("\n"));
      currentChunk = [];
    }
    currentChunk.push(line);
  }

  if (currentChunk.length > 0) {
    chunks.push(currentChunk.join("\n"));
  }

  return chunks;
}

function parseFileChunk(chunk: string): FileDiff | null {
  const lines = chunk.split("\n");
  if (lines.length === 0) return null;

  const diffLine = lines[0];
  if (!diffLine?.startsWith("diff --git ")) return null;

  let oldPath = "";
  let newPath = "";
  let status = "modified";

  // Parse a/path b/path from diff line
  const pathMatch = diffLine.match(/^diff --git a\/(.+?) b\/(.+)$/);
  if (pathMatch) {
    oldPath = pathMatch[1]!;
    newPath = pathMatch[2]!;
  }

  // Detect status from header lines
  let headerEnd = 1;
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i]!;
    if (line.startsWith("@@")) {
      headerEnd = i;
      break;
    }
    if (line.startsWith("new file mode")) {
      status = "added";
    } else if (line.startsWith("deleted file mode")) {
      status = "removed";
    } else if (line.startsWith("rename from")) {
      status = "renamed";
    } else if (line.startsWith("similarity index") || line.startsWith("copy from")) {
      status = "renamed";
    }
    headerEnd = i + 1;
  }

  // Parse hunks
  const hunks = parseHunks(lines.slice(headerEnd));

  // Reconstruct raw diff for this file
  const rawDiff = chunk;

  return { oldPath, newPath, status, hunks, rawDiff };
}

function parseHunks(lines: string[]): DiffHunk[] {
  const hunks: DiffHunk[] = [];
  let currentHunk: DiffHunk | null = null;

  for (const line of lines) {
    const hunkMatch = line.match(/^@@\s+-(\d+)(?:,(\d+))?\s+\+(\d+)(?:,(\d+))?\s+@@(.*)$/);
    if (hunkMatch) {
      if (currentHunk) hunks.push(currentHunk);
      currentHunk = {
        header: line,
        oldStart: parseInt(hunkMatch[1]!, 10),
        oldCount: parseInt(hunkMatch[2] ?? "1", 10),
        newStart: parseInt(hunkMatch[3]!, 10),
        newCount: parseInt(hunkMatch[4] ?? "1", 10),
        lines: [],
      };
      continue;
    }

    if (!currentHunk) continue;

    if (line.startsWith("+")) {
      currentHunk.lines.push({
        type: "add",
        content: line.slice(1),
      });
    } else if (line.startsWith("-")) {
      currentHunk.lines.push({
        type: "remove",
        content: line.slice(1),
      });
    } else if (line.startsWith(" ") || line === "") {
      currentHunk.lines.push({
        type: "context",
        content: line.slice(1),
      });
    } else if (line.startsWith("\\")) {
      // "\ No newline at end of file" — skip
    }
  }

  if (currentHunk) hunks.push(currentHunk);

  // Assign line numbers
  for (const hunk of hunks) {
    let oldLine = hunk.oldStart;
    let newLine = hunk.newStart;
    for (const diffLine of hunk.lines) {
      switch (diffLine.type) {
        case "context":
          diffLine.oldLineNumber = oldLine++;
          diffLine.newLineNumber = newLine++;
          break;
        case "add":
          diffLine.newLineNumber = newLine++;
          break;
        case "remove":
          diffLine.oldLineNumber = oldLine++;
          break;
      }
    }
  }

  return hunks;
}

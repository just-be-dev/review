import { createMemo } from "solid-js";
import { SyntaxStyle } from "@opentui/core";
import { currentDiff } from "../state/derived.ts";
import { focusArea } from "../state/store.ts";

const syntaxStyle = SyntaxStyle.create();

function inferFiletype(path: string): string {
  const ext = path.split(".").pop() ?? "";
  const map: Record<string, string> = {
    ts: "typescript",
    tsx: "typescript",
    js: "javascript",
    jsx: "javascript",
    py: "python",
    rb: "ruby",
    go: "go",
    rs: "rust",
    java: "java",
    md: "markdown",
    json: "json",
    yaml: "yaml",
    yml: "yaml",
    toml: "toml",
    css: "css",
    html: "html",
    sh: "bash",
    bash: "bash",
    zsh: "bash",
  };
  return map[ext] ?? ext;
}

export function DiffView() {
  const diffContent = createMemo(() => {
    const diff = currentDiff();
    if (!diff) return "";
    return diff.rawDiff;
  });

  const filetype = createMemo(() => {
    const diff = currentDiff();
    if (!diff) return "";
    return inferFiletype(diff.newPath);
  });

  return (
    <diff
      diff={diffContent()}
      view="unified"
      filetype={filetype()}
      syntaxStyle={syntaxStyle}
      showLineNumbers
      addedBg="#003c00"
      removedBg="#3c0000"
      addedSignColor="green"
      removedSignColor="red"
      flexGrow={1}
    />
  );
}

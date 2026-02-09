import { Show, createMemo, createResource } from "solid-js";
import { SyntaxStyle } from "@opentui/core";
import { selectedFile } from "../state/derived.ts";
import { pr } from "../state/store.ts";
import { getFileContent } from "../data/file-content.ts";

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

export function FileView() {
  const fetchArgs = createMemo(() => {
    const file = selectedFile();
    const prData = pr();
    if (!file || !prData) return null;
    return { branch: prData.headRefName, path: file.path };
  });

  const [content] = createResource(fetchArgs, async (args) => {
    try {
      return await getFileContent(args.branch, args.path);
    } catch {
      return "// Failed to load file content";
    }
  });

  return (
    <box flexGrow={1} flexDirection="column">
      <Show when={!content.loading} fallback={<text>Loading file...</text>}>
        <code
          content={content() ?? ""}
          filetype={inferFiletype(selectedFile()?.path ?? "")}
          syntaxStyle={syntaxStyle}
          flexGrow={1}
        />
      </Show>
    </box>
  );
}

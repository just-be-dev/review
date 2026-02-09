import { createMemo } from "solid-js";
import { files, selectedFileIndex, focusArea } from "../state/store.ts";
import { selectFile, focusMain } from "../state/actions.ts";
import type { PRFile } from "../types.ts";

function statusIndicator(status: string): string {
  switch (status) {
    case "added":
      return "+";
    case "removed":
      return "-";
    case "renamed":
      return "R";
    default:
      return "~";
  }
}

function formatFileName(file: PRFile): string {
  const indicator = statusIndicator(file.status);
  const changes = `+${file.additions} -${file.deletions}`;
  return `${indicator} ${file.path} (${changes})`;
}

export function Sidebar() {
  const options = createMemo(() =>
    files().map((file) => ({
      name: formatFileName(file),
      description: "",
    })),
  );

  return (
    <box
      width={40}
      flexShrink={0}
      flexDirection="column"
      border
      borderStyle="rounded"
      borderColor={focusArea() === "sidebar" ? "cyan" : "gray"}
      title=" Files "
      titleAlignment="left"
    >
      <select
        flexGrow={1}
        options={options()}
        selectedIndex={selectedFileIndex()}
        focused={focusArea() === "sidebar"}
        onChange={(index) => selectFile(index)}
        onSelect={() => focusMain()}
        selectedBackgroundColor="cyan"
        selectedTextColor="black"
        textColor="white"
        wrapSelection
        showScrollIndicator
      />
    </box>
  );
}

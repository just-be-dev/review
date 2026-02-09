import { Show } from "solid-js";
import { viewMode, focusArea } from "../state/store.ts";
import { selectedFile } from "../state/derived.ts";
import { DiffView } from "./diff-view.tsx";
import { FileView } from "./file-view.tsx";
import { CommentOverlay } from "./comment-overlay.tsx";

export function MainPanel() {
  return (
    <box
      flexGrow={1}
      flexDirection="column"
      border
      borderStyle="rounded"
      borderColor={focusArea() === "main" ? "cyan" : "gray"}
      title={` ${selectedFile()?.path ?? "No file selected"} [${viewMode()}] `}
      titleAlignment="left"
    >
      <Show
        when={selectedFile()}
        fallback={
          <box flexGrow={1} justifyContent="center" alignItems="center">
            <text fg="gray">Select a file from the sidebar</text>
          </box>
        }
      >
        <Show when={viewMode() === "diff"} fallback={<FileView />}>
          <DiffView />
        </Show>
        <CommentOverlay />
      </Show>
    </box>
  );
}

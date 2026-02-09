import { Show } from "solid-js";
import { pr, files, selectedFileIndex, viewMode, screen, prListLoading } from "../state/store.ts";
import { filteredPRList } from "../state/derived.ts";

export function StatusBar() {
  return (
    <box height={1} flexShrink={0} flexDirection="row" justifyContent="space-between">
      <Show when={screen() === "select"}>
        <text fg="cyan">
          {prListLoading() ? "Loading..." : `${filteredPRList().length} PRs`}
        </text>
        <text fg="gray">
          j/k:nav Enter:open m:mine r:requested o:authored /:search R:refresh ?:help q:quit
        </text>
      </Show>

      <Show when={screen() === "review"}>
        <text fg="cyan">
          {pr()
            ? `PR #${pr()!.number}: ${pr()!.title}`
            : "Loading..."}
        </text>
        <text fg="gray">
          {files().length > 0
            ? `${selectedFileIndex() + 1}/${files().length}`
            : ""}{" "}
          | {viewMode()} | j/k:nav Tab:view e:edit a:agent ?:help Esc:back q:quit
        </text>
      </Show>
    </box>
  );
}

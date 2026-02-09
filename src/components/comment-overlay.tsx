import { For, Show } from "solid-js";
import { currentFileComments, commentsByLine } from "../state/derived.ts";

export function CommentOverlay() {
  return (
    <Show when={currentFileComments().length > 0}>
      <box
        border
        borderStyle="rounded"
        borderColor="yellow"
        title=" Comments "
        titleAlignment="left"
        height={10}
        flexShrink={0}
        flexDirection="column"
        overflow="scroll"
        padding={1}
      >
        <For each={currentFileComments()}>
          {(comment) => (
            <box flexDirection="column" marginBottom={1}>
              <text fg="yellow">
                {comment.user.login}
                {comment.line ? ` (line ${comment.line})` : ""}:
              </text>
              <text fg="white">{comment.body}</text>
            </box>
          )}
        </For>
      </box>
    </Show>
  );
}

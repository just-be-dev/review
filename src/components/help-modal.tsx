import { Show, For, createMemo } from "solid-js";
import { helpVisible, screen } from "../state/store.ts";

const selectShortcuts = [
  ["j / k / \u2191 / \u2193", "Navigate PRs"],
  ["Enter", "Open selected PR"],
  ["m", "Filter: assigned to me"],
  ["r", "Filter: review requested"],
  ["o", "Filter: authored by me"],
  ["/", "Search / filter"],
  ["R", "Refresh PR list"],
  ["?", "Toggle this help"],
  ["Escape", "Clear filter / close"],
  ["q", "Quit"],
];

const reviewShortcuts = [
  ["j / k / \u2191 / \u2193", "Navigate files"],
  ["Enter", "Select file, focus diff"],
  ["Tab", "Toggle diff \u2194 full file"],
  ["e", "Open in $EDITOR"],
  ["a", "Toggle agent panel"],
  ["r", "Refresh comments"],
  ["?", "Toggle this help"],
  ["Escape", "Close panel / back"],
  ["q", "Quit"],
];

export function HelpModal() {
  const shortcuts = createMemo(() =>
    screen() === "select" ? selectShortcuts : reviewShortcuts,
  );

  return (
    <Show when={helpVisible()}>
      <box
        position="absolute"
        top="20%"
        left="25%"
        width="50%"
        height="60%"
        border
        borderStyle="rounded"
        borderColor="cyan"
        title=" Keyboard Shortcuts "
        titleAlignment="center"
        backgroundColor="#14141e"
        shouldFill
        padding={2}
        zIndex={100}
        flexDirection="column"
      >
        <For each={shortcuts()}>
          {([key, desc]) => (
            <box flexDirection="row" height={1}>
              <text fg="yellow" width={20}>
                {key}
              </text>
              <text fg="white">{desc}</text>
            </box>
          )}
        </For>
        <box marginTop={2}>
          <text fg="gray">Press ? or Escape to close</text>
        </box>
      </box>
    </Show>
  );
}

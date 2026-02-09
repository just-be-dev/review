import { createMemo } from "solid-js";
import { selectedPRIndex, setSelectedPRIndex, prListLoading, prListError } from "../state/store.ts";
import { filteredPRList } from "../state/derived.ts";
import { selectPRAction } from "../state/actions.ts";
import type { PRListItem } from "../types.ts";

function formatPROption(pr: PRListItem): { name: string; description: string } {
  const draft = pr.isDraft ? "\u25CC " : "\u25CF ";
  const title = pr.title.length > 60 ? pr.title.slice(0, 57) + "..." : pr.title;
  return {
    name: `${draft}#${pr.number}  ${title}`,
    description: `${pr.repo}  @${pr.author.login}`,
  };
}

export function PRList() {
  const options = createMemo(() => {
    if (prListLoading()) return [{ name: "Loading PRs...", description: "" }];
    if (prListError()) return [{ name: `Error: ${prListError()}`, description: "" }];
    const list = filteredPRList().map(formatPROption);
    if (list.length === 0) return [{ name: "No open PRs found", description: "" }];
    return list;
  });

  const isInteractive = createMemo(
    () => !prListLoading() && !prListError() && filteredPRList().length > 0,
  );

  return (
    <box
      flexGrow={1}
      flexDirection="column"
      border
      borderStyle="rounded"
      borderColor="cyan"
      title=" PRs "
      titleAlignment="left"
    >
      <select
        flexGrow={1}
        options={options()}
        selectedIndex={selectedPRIndex()}
        focused={isInteractive()}
        onChange={(index: number) => {
          if (isInteractive()) setSelectedPRIndex(index);
        }}
        onSelect={() => {
          if (isInteractive()) selectPRAction();
        }}
        selectedBackgroundColor="cyan"
        selectedTextColor="black"
        textColor="white"
        wrapSelection
        showScrollIndicator
      />
    </box>
  );
}

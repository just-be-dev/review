import { filterPreset, filterQuery, filterInputFocused, repos } from "../state/store.ts";
import { setFilterPresetAction, setFilterQueryAction, toggleFilterInput } from "../state/actions.ts";
import type { FilterPreset } from "../types.ts";

const presetTabs: { label: string; value: FilterPreset; key: string }[] = [
  { label: "All", value: "all", key: "a" },
  { label: "Assigned", value: "mine", key: "m" },
  { label: "Requested", value: "review-requested", key: "r" },
  { label: "Authored", value: "authored", key: "o" },
];

function renderTabs(): string {
  return presetTabs
    .map((tab) => {
      const active = filterPreset() === tab.value;
      return active ? `[${tab.label}]` : ` ${tab.label} `;
    })
    .join(" ");
}

export function FilterBar() {
  return (
    <box
      flexShrink={0}
      height={3}
      flexDirection="row"
      border
      borderStyle="rounded"
      borderColor="gray"
      title={` ${repos().join(", ")} `}
      titleAlignment="left"
      justifyContent="space-between"
    >
      <text fg="white">{renderTabs()}</text>
      <box width={30} flexShrink={0}>
        <input
          placeholder="/ search..."
          value={filterQuery()}
          focused={filterInputFocused()}
          onSubmit={(value) => {
            if (typeof value === "string") {
              setFilterQueryAction(value);
              toggleFilterInput();
            }
          }}
          onChange={(value) => {
            if (typeof value === "string") {
              setFilterQueryAction(value);
            }
          }}
          textColor="white"
        />
      </box>
    </box>
  );
}

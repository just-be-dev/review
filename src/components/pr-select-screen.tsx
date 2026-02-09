import { FilterBar } from "./filter-bar.tsx";
import { PRList } from "./pr-list.tsx";

export function PRSelectScreen() {
  return (
    <box flexDirection="column" width="100%" flexGrow={1}>
      <FilterBar />
      <PRList />
    </box>
  );
}

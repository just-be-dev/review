import { Show, onMount } from "solid-js";
import { useRenderer } from "@opentui/solid";
import { Sidebar } from "./components/sidebar.tsx";
import { MainPanel } from "./components/main-panel.tsx";
import { AgentPanel } from "./components/agent-panel.tsx";
import { StatusBar } from "./components/status-bar.tsx";
import { HelpModal } from "./components/help-modal.tsx";
import { PRSelectScreen } from "./components/pr-select-screen.tsx";
import { useGlobalKeyboard } from "./hooks/use-keyboard.ts";
import {
  initializePR,
  initializeSelect,
  openCurrentFileInEditor,
} from "./state/actions.ts";
import { loading, error, screen, setScreen } from "./state/store.ts";
import type { CLIArgs } from "./utils/cli-args.ts";

export function App(props: { args: CLIArgs }) {
  const renderer = useRenderer();

  useGlobalKeyboard(
    () => {
      renderer.destroy();
    },
    () => {
      openCurrentFileInEditor(renderer);
    },
  );

  onMount(() => {
    if (props.args.mode === "review") {
      setScreen("review");
      initializePR(props.args.prNumber);
    } else {
      initializeSelect(props.args.repos);
    }
  });

  return (
    <box flexDirection="column" width="100%" height="100%">
      <Show when={screen() === "select"}>
        <PRSelectScreen />
      </Show>

      <Show when={screen() === "review"}>
        <Show when={error()}>
          <box border borderColor="red" padding={1}>
            <text fg="red">Error: {error()}</text>
          </box>
        </Show>

        <Show when={loading()}>
          <box flexGrow={1} justifyContent="center" alignItems="center">
            <text fg="cyan">Loading PR...</text>
          </box>
        </Show>

        <Show when={!loading() && !error()}>
          <box flexDirection="row" flexGrow={1}>
            <Sidebar />
            <MainPanel />
          </box>
          <AgentPanel />
        </Show>
      </Show>

      <StatusBar />
      <HelpModal />
    </box>
  );
}

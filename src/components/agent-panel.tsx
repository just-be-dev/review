import { Show } from "solid-js";
import { agentPanelOpen, agentResponse, agentLoading, focusArea } from "../state/store.ts";
import { askAgent } from "../hooks/use-agent.ts";

export function AgentPanel() {
  return (
    <Show when={agentPanelOpen()}>
      <box
        border
        borderStyle="rounded"
        borderColor={focusArea() === "agent" ? "cyan" : "gray"}
        title=" Ask Claude "
        titleAlignment="left"
        height={10}
        flexShrink={0}
        flexDirection="column"
        padding={1}
      >
        <box flexDirection="row" height={1} flexShrink={0}>
          <text fg="cyan" flexShrink={0}>
            {"❯ "}
          </text>
          <input
            focused={focusArea() === "agent"}
            placeholder="Ask a question about this code..."
            onSubmit={(value) => {
              if (typeof value === "string" && value.trim()) askAgent(value.trim());
            }}
            flexGrow={1}
          />
        </box>
        <box flexGrow={1} marginTop={1} overflow="scroll">
          <Show when={agentLoading()}>
            <text fg="yellow">Thinking...</text>
          </Show>
          <Show when={!agentLoading() && agentResponse()}>
            <text fg="white">{agentResponse()}</text>
          </Show>
        </box>
      </box>
    </Show>
  );
}

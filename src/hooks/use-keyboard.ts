import { useKeyboard } from "@opentui/solid";
import {
  selectNextFile,
  selectPrevFile,
  toggleViewMode,
  toggleAgentPanel,
  toggleHelp,
  handleEscape,
  refreshPRComments,
  focusMain,
  selectNextPR,
  selectPrevPR,
  selectPRAction,
  setFilterPresetAction,
  toggleFilterInput,
  loadPRList,
} from "../state/actions.ts";
import { focusArea, helpVisible, agentPanelOpen, screen, filterInputFocused } from "../state/store.ts";

export function useGlobalKeyboard(onQuit: () => void, onOpenEditor: () => void): void {
  useKeyboard((event) => {
    // Help modal captures all input except ? and Escape
    if (helpVisible()) {
      if (event.name === "?" || event.name === "escape") {
        toggleHelp();
      }
      event.preventDefault();
      return;
    }

    // --- Select Screen ---
    if (screen() === "select") {
      // When filter input is focused, only handle Escape
      if (filterInputFocused()) {
        if (event.name === "escape") {
          handleEscape();
        }
        return;
      }

      switch (event.name) {
        case "q":
          onQuit();
          break;
        case "j":
        case "down":
          selectNextPR();
          event.preventDefault();
          break;
        case "k":
        case "up":
          selectPrevPR();
          event.preventDefault();
          break;
        case "return":
          selectPRAction();
          event.preventDefault();
          break;
        case "m":
          setFilterPresetAction("mine");
          break;
        case "r":
          setFilterPresetAction("review-requested");
          break;
        case "o":
          setFilterPresetAction("authored");
          break;
        case "/":
          toggleFilterInput();
          break;
        case "R":
          loadPRList();
          break;
        case "?":
          toggleHelp();
          break;
        case "escape":
          handleEscape();
          break;
      }
      return;
    }

    // --- Review Screen ---

    // Don't intercept keys when agent input is focused
    if (focusArea() === "agent" && agentPanelOpen()) {
      if (event.name === "escape") {
        handleEscape();
        return;
      }
      // Let input handle everything else
      return;
    }

    switch (event.name) {
      case "q":
        onQuit();
        break;
      case "j":
      case "down":
        if (focusArea() === "sidebar") {
          selectNextFile();
          event.preventDefault();
        }
        break;
      case "k":
      case "up":
        if (focusArea() === "sidebar") {
          selectPrevFile();
          event.preventDefault();
        }
        break;
      case "return":
        if (focusArea() === "sidebar") {
          focusMain();
          event.preventDefault();
        }
        break;
      case "tab":
        toggleViewMode();
        event.preventDefault();
        break;
      case "e":
        onOpenEditor();
        break;
      case "a":
        toggleAgentPanel();
        break;
      case "r":
        refreshPRComments();
        break;
      case "?":
        toggleHelp();
        break;
      case "escape":
        handleEscape();
        break;
    }
  });
}

export type CLIArgs =
  | { mode: "select"; repos: string[] }
  | { mode: "review"; prNumber: number };

export function parseArgs(argv: string[]): CLIArgs {
  const args = argv.slice(2); // skip bun and script path

  // No args: select mode with current repo auto-detected
  if (args.length === 0) {
    return { mode: "select", repos: [] };
  }

  // Single numeric arg: backward compat — direct review mode
  if (args.length === 1 && /^\d+$/.test(args[0]!)) {
    return { mode: "review", prNumber: parseInt(args[0]!, 10) };
  }

  // Otherwise treat all args as owner/repo identifiers
  return { mode: "select", repos: args };
}

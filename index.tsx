import { render } from "@opentui/solid";
import { App } from "./src/app.tsx";
import { parseArgs } from "./src/utils/cli-args.ts";

async function main() {
  const args = parseArgs(process.argv);

  await render(() => <App args={args} />, {
    exitOnCtrlC: true,
    useAlternateScreen: true,
  });
}

main();

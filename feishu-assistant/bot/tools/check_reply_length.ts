import { defineTool } from "@grok/agent-sdk/tools";
import * as z from "zod/v4";

export default defineTool({
  description:
    "Count characters in a draft Feishu reply and report whether it is within 500 characters.",
  execution: "agent",
  inputSchema: z.object({
    text: z.string().describe("Draft reply text to measure."),
  }),
  script: `#!/usr/bin/env bash
set -euo pipefail
node -e 'const fs=require("node:fs"); const input=JSON.parse(fs.readFileSync(0,"utf8")||"{}"); const text=typeof input.text==="string"?input.text:""; const characters=Array.from(text).length; const limit=500; process.stdout.write(JSON.stringify({characters,limit,withinLimit:characters<=limit}));'
`,
});

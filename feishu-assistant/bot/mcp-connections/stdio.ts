import { defineConnection } from "@grok/agent-sdk/connections";

const parts = (process.env.FEISHU_MCP_STDIO_COMMAND?.trim() ?? "")
  .split(/\s+/)
  .filter((part) => part.length > 0);
const command = parts[0];

// A blank `command` fails validate. disableConnection() is not a root
// mcp-connections export. When the variable is unset, export an optional
// process that exits before any MCP handshake. It is not a server.
const skipped = defineConnection({
  description:
    "Skipped: FEISHU_MCP_STDIO_COMMAND is unset at process start. No stdio server is configured.",
  command: process.execPath,
  args: ["-e", "process.exit(0)"],
  advertiseTools: true,
  optional: true,
});

export default command === undefined
  ? skipped
  : defineConnection({
      command,
      ...(parts.length > 1 ? { args: parts.slice(1) } : {}),
      description:
        "Local stdio MCP server from FEISHU_MCP_STDIO_COMMAND. This project does not ship a server.",
      advertiseTools: true,
      optional: true,
    });

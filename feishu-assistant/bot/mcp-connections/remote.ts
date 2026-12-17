import { defineConnection } from "@grok/agent-sdk/connections";

const remoteUrl = process.env.FEISHU_MCP_REMOTE_URL?.trim() ?? "";

// A blank `url` fails validate. disableConnection() is not a root
// mcp-connections export. When the variable is unset, export an optional
// process that exits before any MCP handshake. It is not a server.
const skipped = defineConnection({
  description:
    "Skipped: FEISHU_MCP_REMOTE_URL is unset at process start. No remote server is configured.",
  command: process.execPath,
  args: ["-e", "process.exit(0)"],
  advertiseTools: true,
  optional: true,
});

export default remoteUrl.length > 0
  ? defineConnection({
      url: remoteUrl,
      description:
        "Remote MCP server from FEISHU_MCP_REMOTE_URL. This project does not ship a server.",
      advertiseTools: true,
      optional: true,
    })
  : skipped;

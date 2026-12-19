import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { GitHubClient } from "../github/client.js";
import { registerTools } from "./tools.js";

export function createMcpServer(client: GitHubClient): McpServer {
  const server = new McpServer({
    name: "github-dev-mcp",
    version: "0.1.0",
  });

  registerTools(server, client);
  return server;
}

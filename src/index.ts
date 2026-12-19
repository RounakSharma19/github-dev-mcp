import { loadConfig } from "./config/env.js";
import { GitHubClient } from "./github/client.js";
import { createMcpServer } from "./mcp/server.js";
import { startHttp } from "./transports/http.js";
import { startStdio } from "./transports/stdio.js";

async function main(): Promise<void> {
  const config = loadConfig();
  const client = new GitHubClient(config.GITHUB_TOKEN);
  const server = createMcpServer(client);

  if (config.MCP_TRANSPORT === "http") {
    await startHttp(server, {
      host: config.MCP_HOST,
      port: config.MCP_PORT,
      ...(config.MCP_AUTH_TOKEN ? { authToken: config.MCP_AUTH_TOKEN } : {}),
    });
  } else {
    await startStdio(server);
  }
}

main().catch((error: unknown) => {
  console.error("Failed to start GitHub Dev MCP:", error);
  process.exitCode = 1;
});

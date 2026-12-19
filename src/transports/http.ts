import { createServer } from "node:http";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";

export async function startHttp(
  server: McpServer,
  options: { host: string; port: number; authToken?: string },
): Promise<void> {
  const isLoopback = options.host === "127.0.0.1" || options.host === "localhost" || options.host === "::1";
  if (!isLoopback && !options.authToken) {
    throw new Error("An MCP_AUTH_TOKEN is required when binding HTTP to a non-loopback host");
  }

  const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined });
  await server.connect(transport);

  const httpServer = createServer(async (req, res) => {
    if (req.url?.split("?")[0] !== "/mcp") {
      res.writeHead(404).end("Not found");
      return;
    }

    if (options.authToken && req.headers.authorization !== `Bearer ${options.authToken}`) {
      res.writeHead(401).end("Unauthorized");
      return;
    }

    if (req.method !== "POST" && req.method !== "GET" && req.method !== "DELETE") {
      res.writeHead(405, { Allow: "GET, POST, DELETE" }).end("Method not allowed");
      return;
    }

    try {
      await transport.handleRequest(req, res);
    } catch {
      if (!res.headersSent) res.writeHead(500).end("Internal server error");
    }
  });

  await new Promise<void>((resolve, reject) => {
    httpServer.once("error", reject);
    httpServer.listen(options.port, options.host, () => resolve());
  });

  console.error(`GitHub Dev MCP listening on http://${options.host}:${options.port}/mcp`);
}

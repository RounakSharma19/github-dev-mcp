import { createServer } from "node:http";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";

export async function startHttp(
  createMcpServer: () => McpServer,
  options: { host: string; port: number; authToken?: string; allowedHosts: string[] },
): Promise<void> {
  const isLoopback = options.host === "127.0.0.1" || options.host === "localhost" || options.host === "::1";
  if (!isLoopback && !options.authToken) {
    throw new Error("An MCP_AUTH_TOKEN is required when binding HTTP to a non-loopback host");
  }

  const allowedHosts = new Set(
    [...options.allowedHosts, options.host, "localhost", "127.0.0.1", "::1"]
      .map((host) => host.toLowerCase().replace(/^\[|\]$/g, "")),
  );

  const httpServer = createServer(async (req, res) => {
    if (req.url?.split("?")[0] === "/health" && req.method === "GET") {
      res.writeHead(200, { "Content-Type": "application/json" }).end(JSON.stringify({ status: "ok", name: "github-dev-mcp" }));
      return;
    }
    if (req.url?.split("?")[0] !== "/mcp") {
      res.writeHead(404).end("Not found");
      return;
    }

    let requestHostname = "";
    try {
      requestHostname = new URL(`http://${req.headers.host ?? ""}`).hostname.toLowerCase().replace(/^\[|\]$/g, "");
    } catch {
      res.writeHead(400).end("Invalid Host header");
      return;
    }
    if (!allowedHosts.has(requestHostname)) {
      res.writeHead(403).end("Host header is not allowed");
      return;
    }

    // This service uses a pre-shared static bearer token, not OAuth.
    // Do not send WWW-Authenticate: Bearer: MCP clients may interpret that
    // challenge as an instruction to discover an OAuth authorization server.
    if (options.authToken && req.headers.authorization !== `Bearer ${options.authToken}`) {
      res.writeHead(401, { "Content-Type": "text/plain" }).end("Unauthorized");
      return;
    }

    if (req.method !== "POST") {
      res.writeHead(405, { Allow: "POST" }).end("Use POST for stateless MCP requests");
      return;
    }

    const server = createMcpServer();
    // The SDK runtime uses undefined for stateless mode; the v1 type omits undefined from this optional property.
    const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined as never });
    res.on("close", () => {
      void transport.close();
      void server.close();
    });

    try {
      await server.connect(transport);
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

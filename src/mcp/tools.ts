import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { GitHubClient } from "../github/client.js";

const ownerSchema = z.string().min(1).max(100).regex(/^[A-Za-z0-9-]+$/);
const repoSchema = z.string().min(1).max(100).regex(/^[A-Za-z0-9_.-]+$/);
const pageSchema = z.number().int().min(1).max(100).default(30);
const prNumberSchema = z.number().int().min(1);
const refSchema = z.string().min(1).max(200);

function jsonResult(data: unknown) {
  return {
    content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }],
  };
}

function repositoryPath(owner: string, repo: string): string {
  return `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`;
}

export function registerTools(server: McpServer, client: GitHubClient): void {
  server.registerTool("github_get_authenticated_user", {
    description: "Get the authenticated GitHub user.",
    inputSchema: {},
  }, async () => jsonResult(await client.request("/user")));

  server.registerTool("github_get_repository", {
    description: "Get repository metadata.",
    inputSchema: { owner: ownerSchema, repo: repoSchema },
  }, async ({ owner, repo }) =>
    jsonResult(await client.request(repositoryPath(owner, repo))));

  server.registerTool("github_list_issues", {
    description: "List issues for a repository. Pull requests are excluded.",
    inputSchema: {
      owner: ownerSchema,
      repo: repoSchema,
      state: z.enum(["open", "closed", "all"]).default("open"),
      perPage: pageSchema,
    },
  }, async ({ owner, repo, state, perPage }) =>
    jsonResult(await client.request(
      `${repositoryPath(owner, repo)}/issues?state=${state}&per_page=${perPage}`,
    )));

  server.registerTool("github_list_pull_requests", {
    description: "List pull requests for a repository.",
    inputSchema: {
      owner: ownerSchema,
      repo: repoSchema,
      state: z.enum(["open", "closed", "all"]).default("open"),
      perPage: pageSchema,
    },
  }, async ({ owner, repo, state, perPage }) =>
    jsonResult(await client.request(
      `${repositoryPath(owner, repo)}/pulls?state=${state}&per_page=${perPage}`,
    )));

  server.registerTool("github_get_pull_request", {
    description: "Get detailed metadata for one pull request, including mergeability, branches, and change statistics.",
    inputSchema: { owner: ownerSchema, repo: repoSchema, pullNumber: prNumberSchema },
  }, async ({ owner, repo, pullNumber }) =>
    jsonResult(await client.request(`${repositoryPath(owner, repo)}/pulls/${pullNumber}`)));

  server.registerTool("github_list_pull_request_files", {
    description: "List files changed by a pull request, including additions, deletions, and patch snippets when GitHub provides them.",
    inputSchema: {
      owner: ownerSchema,
      repo: repoSchema,
      pullNumber: prNumberSchema,
      perPage: pageSchema,
      page: z.number().int().min(1).max(1000).default(1),
    },
  }, async ({ owner, repo, pullNumber, perPage, page }) =>
    jsonResult(await client.request(
      `${repositoryPath(owner, repo)}/pulls/${pullNumber}/files?per_page=${perPage}&page=${page}`,
    )));

  server.registerTool("github_list_commits", {
    description: "List commits on a repository branch, tag, or commit ref.",
    inputSchema: {
      owner: ownerSchema,
      repo: repoSchema,
      ref: refSchema,
      perPage: pageSchema,
      page: z.number().int().min(1).max(1000).default(1),
    },
  }, async ({ owner, repo, ref, perPage, page }) =>
    jsonResult(await client.request(
      `${repositoryPath(owner, repo)}/commits?sha=${encodeURIComponent(ref)}&per_page=${perPage}&page=${page}`,
    )));

  server.registerTool("github_compare_commits", {
    description: "Compare two branches, tags, or commit SHAs and return commit and changed-file details.",
    inputSchema: {
      owner: ownerSchema,
      repo: repoSchema,
      base: refSchema,
      head: refSchema,
    },
  }, async ({ owner, repo, base, head }) =>
    jsonResult(await client.request(
      `${repositoryPath(owner, repo)}/compare/${encodeURIComponent(base)}...${encodeURIComponent(head)}`,
    )));

  server.registerTool("github_get_file_contents", {
    description: "Read a text file from a repository branch or ref.",
    inputSchema: {
      owner: ownerSchema,
      repo: repoSchema,
      path: z.string().min(1).max(500),
      ref: refSchema.optional(),
    },
  }, async ({ owner, repo, path, ref }) => {
    const segments = path.split("/");
    if (path.startsWith("/") || path.includes("\\") || segments.some((segment) => !segment || segment === "." || segment === "..")) {
      throw new Error("File path must be a relative repository path without empty, dot, or parent segments");
    }
    const query = ref ? `?ref=${encodeURIComponent(ref)}` : "";
    const result = await client.request<{ content?: string; encoding?: string; name?: string; path?: string }>(
      `${repositoryPath(owner, repo)}/contents/${segments.map(encodeURIComponent).join("/")}${query}`,
    );
    return jsonResult({
      ...result,
      decodedContent: result.content && result.encoding === "base64"
        ? Buffer.from(result.content, "base64").toString("utf8")
        : undefined,
    });
  });

  server.registerTool("github_list_branches", {
    description: "List branches in a repository.",
    inputSchema: { owner: ownerSchema, repo: repoSchema, perPage: pageSchema },
  }, async ({ owner, repo, perPage }) =>
    jsonResult(await client.request(
      `${repositoryPath(owner, repo)}/branches?per_page=${perPage}`,
    )));

  server.registerTool("github_search_code", {
    description: "Search code available to the authenticated user.",
    inputSchema: {
      query: z.string().min(1).max(256),
      perPage: pageSchema,
    },
  }, async ({ query, perPage }) =>
    jsonResult(await client.request(
      `/search/code?q=${encodeURIComponent(query)}&per_page=${perPage}`,
    )));

  server.registerTool("github_create_issue", {
    description: "Create an issue in a repository. Requires Issues write permission.",
    inputSchema: {
      owner: ownerSchema,
      repo: repoSchema,
      title: z.string().min(1).max(256),
      body: z.string().max(65536).optional(),
    },
  }, async ({ owner, repo, title, body }) =>
    jsonResult(await client.request(
      `${repositoryPath(owner, repo)}/issues`,
      { method: "POST", body: JSON.stringify({ title, ...(body ? { body } : {}) }) },
    )));
}

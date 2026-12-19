import { afterEach, describe, expect, it, vi } from "vitest";
import { GitHubApiError, GitHubClient } from "../src/github/client.js";

describe("GitHubClient", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("sends authorization and GitHub API headers", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ login: "octocat" }), { status: 200 }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const client = new GitHubClient("test-token");
    await expect(client.request("/user")).resolves.toEqual({ login: "octocat" });

    const [, options] = fetchMock.mock.calls[0] as [URL, RequestInit];
    const headers = new Headers(options.headers);
    expect(headers.get("authorization")).toBe("Bearer test-token");
    expect(headers.get("x-github-api-version")).toBe("2022-11-28");
  });

  it("rejects unsuccessful GitHub API responses", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(
      new Response("Forbidden", { status: 403 }),
    ));

    const client = new GitHubClient("test-token");
    await expect(client.request("/user")).rejects.toBeInstanceOf(GitHubApiError);
  });

  it("rejects non-API paths", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    const client = new GitHubClient("test-token");
    await expect(client.request("//example.com")).rejects.toThrow();
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

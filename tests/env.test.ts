import { describe, expect, it } from "vitest";
import { loadConfig } from "../src/config/env.js";

describe("loadConfig", () => {
  it("applies safe local defaults", () => {
    const config = loadConfig({ GITHUB_TOKEN: "test-token" });
    expect(config.MCP_TRANSPORT).toBe("stdio");
    expect(config.MCP_HOST).toBe("127.0.0.1");
    expect(config.MCP_PORT).toBe(3000);
  });

  it("requires a GitHub token", () => {
    expect(() => loadConfig({})).toThrow();
  });

  it("requires an auth token for non-loopback HTTP binding", () => {
    expect(() => loadConfig({
      GITHUB_TOKEN: "test-token",
      MCP_TRANSPORT: "http",
      MCP_HOST: "0.0.0.0",
    })).toThrow(/MCP_AUTH_TOKEN/);
  });

  it("allows non-loopback HTTP when authentication is configured", () => {
    const config = loadConfig({
      GITHUB_TOKEN: "test-token",
      MCP_TRANSPORT: "http",
      MCP_HOST: "0.0.0.0",
      MCP_AUTH_TOKEN: "test-secret",
    });
    expect(config.MCP_AUTH_TOKEN).toBe("test-secret");
    expect(config.MCP_ALLOWED_HOSTS).toBe("localhost,127.0.0.1");
  });

  it("requires an auth token when HTTP binds beyond loopback", () => {
    expect(() => loadConfig({
      GITHUB_TOKEN: "test-token",
      MCP_TRANSPORT: "http",
      MCP_HOST: "0.0.0.0",
    })).toThrow(/MCP_AUTH_TOKEN/);
  });

  it("allows non-loopback HTTP when an auth token is configured", () => {
    const config = loadConfig({
      GITHUB_TOKEN: "test-token",
      MCP_TRANSPORT: "http",
      MCP_HOST: "0.0.0.0",
      MCP_AUTH_TOKEN: "local-test-secret",
    });
    expect(config.MCP_AUTH_TOKEN).toBe("local-test-secret");
  });
});

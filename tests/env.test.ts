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
});

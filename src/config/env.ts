import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
  GITHUB_TOKEN: z.string().min(1, "GITHUB_TOKEN is required"),
  MCP_TRANSPORT: z.enum(["stdio", "http"]).default("stdio"),
  MCP_HOST: z.string().default("127.0.0.1"),
  MCP_PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  MCP_AUTH_TOKEN: z.string().optional(),
  MCP_ALLOWED_HOSTS: z.string().default("localhost,127.0.0.1"),
}).superRefine((config, context) => {
  const isLoopback = config.MCP_HOST === "127.0.0.1"
    || config.MCP_HOST === "localhost"
    || config.MCP_HOST === "::1";
  if (config.MCP_TRANSPORT === "http" && !isLoopback && !config.MCP_AUTH_TOKEN) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["MCP_AUTH_TOKEN"],
      message: "MCP_AUTH_TOKEN is required when HTTP binds to a non-loopback host",
    });
  }
});

export type AppConfig = z.infer<typeof envSchema>;

export function loadConfig(source: NodeJS.ProcessEnv = process.env): AppConfig {
  return envSchema.parse(source);
}

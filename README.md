# GitHub Dev MCP

An open-source Model Context Protocol (MCP) server for GitHub, built with TypeScript and Node.js. It is designed to expose GitHub repository, issue, pull request, branch, file, and code-search capabilities to MCP-compatible AI clients.

> **Status:** Initial project scaffold. APIs and transports are being implemented incrementally. Review the current implementation and test status before using it with important repositories.

## Goals

- Support local MCP clients through **stdio**.
- Support remote clients through **Streamable HTTP**.
- Validate all tool inputs with Zod.
- Keep credentials in environment variables; never commit tokens.
- Prefer least-privilege GitHub token permissions.
- Provide automated tests, linting, typechecking, and builds.

## Planned tools

| Tool | Purpose |
| --- | --- |
| `github_get_authenticated_user` | Read the authenticated GitHub user |
| `github_get_repository` | Read repository metadata |
| `github_list_issues` | List repository issues |
| `github_list_pull_requests` | List pull requests |
| `github_get_file_contents` | Read a repository file |
| `github_list_branches` | List repository branches |
| `github_search_code` | Search repository code |
| `github_create_issue` | Create an issue |

The available tools depend on the configured token permissions and the implementation currently checked into the repository.

## Requirements

- Node.js 20 or newer
- pnpm 9 or newer
- A GitHub Personal Access Token for authenticated GitHub API access

## Quick start

```bash
pnpm install
cp .env.example .env
```

Set `GITHUB_TOKEN` in `.env`. Do not commit the `.env` file.

```bash
pnpm dev
```

Use the scripts declared in `package.json` for build, lint, typecheck, and tests. The exact scripts are the source of truth for the current scaffold.

## Configuration

See [`.env.example`](./.env.example) for supported environment variables. Keep HTTP listening on localhost during local development. Before exposing an HTTP server beyond localhost, configure authentication, TLS termination, and an appropriate network boundary.

## Security

- Never hard-code or commit access tokens.
- Use a fine-grained token scoped to only the repositories you need.
- Grant read permissions by default; enable issue write access only when needed.
- Treat repository contents, issue text, and pull request descriptions as untrusted input.
- See [SECURITY.md](./SECURITY.md) for reporting guidance.

## Development

```bash
pnpm install
pnpm typecheck
pnpm lint
pnpm test
pnpm build
```

Not every command may be available until the corresponding implementation is merged. Please report missing or failing scripts as issues.

## Contributing

Contributions are welcome. Read [CONTRIBUTING.md](./CONTRIBUTING.md) and follow the [Code of Conduct](./CODE_OF_CONDUCT.md).

## License

MIT. See [LICENSE](./LICENSE).

# GitHub Dev MCP

An open-source Model Context Protocol (MCP) server for GitHub, built with TypeScript and Node.js. It exposes repository, issue, pull request, commit, branch, file, and code-search operations to MCP-compatible AI clients.

**Status:** Early development (0.2.0). Review the CI result and known limitations before using it with important repositories.

## Features

- stdio transport for local MCP clients.
- Streamable HTTP transport for remote MCP clients.
- Zod input validation and fine-grained GitHub token support.
- Pull-request inspection: metadata, changed files, patch snippets, and mergeability.
- Commit history and branch/tag/commit comparisons.
- TypeScript, Vitest, ESLint, and GitHub Actions CI.

## MCP tools

| Tool | Purpose | Permission |
| --- | --- | --- |
| `github_get_authenticated_user` | Read authenticated user | User |
| `github_get_repository` | Read repository metadata | Metadata: read |
| `github_list_issues` | List issues | Issues: read |
| `github_list_pull_requests` | List pull requests | Pull requests: read |
| `github_get_pull_request` | Read PR metadata and mergeability | Pull requests: read |
| `github_list_pull_request_files` | Read changed files and patch snippets | Pull requests: read |
| `github_list_commits` | List commits for a ref | Contents: read |
| `github_compare_commits` | Compare refs and inspect changed files | Contents: read |
| `github_get_file_contents` | Read a repository file | Contents: read |
| `github_list_branches` | List branches | Contents: read |
| `github_search_code` | Search accessible code | Depends on repository access |
| `github_create_issue` | Create an issue | Issues: read/write |

## Requirements

- Node.js 20+
- pnpm 9+
- A GitHub fine-grained personal access token

## Setup

```bash
pnpm install
cp .env.example .env
```

Add your token to `.env`:

```dotenv
GITHUB_TOKEN=github_pat_your_token_here
MCP_TRANSPORT=stdio
```

Never commit `.env` or paste a real token into an issue, pull request, or chat.

## Run with stdio

```bash
pnpm dev
```

Configure your MCP client to launch the built server with Node.js, or use the development command from the project directory. Example client configuration:

```json
{
  "mcpServers": {
    "github-dev-mcp": {
      "command": "node",
      "args": ["/absolute/path/to/github-dev-mcp/dist/index.js"],
      "env": {
        "GITHUB_TOKEN": "YOUR_GITHUB_TOKEN"
      }
    }
  }
}
```

Build first with `pnpm build`.

## Run with Streamable HTTP

Set the following in `.env`:

```dotenv
MCP_TRANSPORT=http
MCP_HOST=127.0.0.1
MCP_PORT=3000
```

Then run:

```bash
pnpm dev
```

The MCP endpoint is `http://127.0.0.1:3000/mcp`. A non-loopback host requires `MCP_AUTH_TOKEN`. `MCP_ALLOWED_HOSTS` controls the accepted Host header values. Each stateless POST request receives an isolated MCP server and transport. Do not expose this development server directly to the public internet; use TLS, authentication, rate limiting, and a trusted reverse proxy.

## Quality checks

```bash
pnpm typecheck
pnpm lint
pnpm test
pnpm build
# or run all checks
pnpm check
```

The GitHub Actions workflow runs the same checks on pushes and pull requests. Check the Actions tab for the current result.

## Token permissions

See [docs/token-permissions.md](docs/token-permissions.md) for least-privilege token scopes.

## Architecture

See [docs/architecture.md](docs/architecture.md).

## Roadmap

- [x] Initial GitHub API client and MCP tools
- [x] stdio transport
- [x] Streamable HTTP transport
- [x] Environment validation and basic tests
- [x] CI workflow
- [x] Pull request metadata and changed-file inspection
- [x] Commit history and ref comparison
- [ ] Expand tool and transport integration tests
- [ ] Add pull request reviews, comments, and branch write operations
- [ ] Add resource and prompt examples
- [ ] Prepare npm release after CI and security review

## Contributing

Contributions are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) and follow [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md).

## License

MIT. See [LICENSE](LICENSE).

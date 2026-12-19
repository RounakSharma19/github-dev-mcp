# Contributing

Thanks for considering a contribution to GitHub Dev MCP.

## Workflow

1. Open an issue to discuss significant changes.
2. Fork the repository and create a focused feature branch.
3. Install dependencies with pnpm.
4. Add or update tests for behavior changes.
5. Run typechecking, linting, tests, and build.
6. Open a pull request describing the change and its security implications.

## Guidelines

- Use TypeScript strict mode.
- Validate external inputs with Zod.
- Keep GitHub API calls behind a small client abstraction.
- Never log tokens or sensitive repository content.
- Prefer least-privilege permissions.
- Keep tools narrowly scoped and document their inputs and outputs.

## Commit messages

Use clear, imperative messages, for example:

- `feat: add pull request inspection tool`
- `fix: validate repository identifiers`
- `docs: clarify HTTP transport setup`

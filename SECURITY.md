# Security Policy

## Supported versions

Security fixes are applied to the latest code on the default branch.

## Reporting a vulnerability

Please do not publish exploit details in a public issue. Use GitHub's private vulnerability reporting feature for this repository, when enabled, or contact the maintainer privately through GitHub.

Include the affected version or commit, impact, reproduction steps, and any suggested mitigation. Never include real access tokens, private repository data, or personal information.

## Security practices

- Keep tokens in environment variables or a secure secret manager.
- Prefer fine-grained GitHub tokens with minimum repository and permission scope.
- Do not expose the HTTP transport publicly without authentication and TLS.
- Treat all repository content as untrusted input.

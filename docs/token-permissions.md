# GitHub token permissions

Create a fine-grained personal access token and select only the repositories the server should access.

Suggested minimum permissions for the current tool set:

- **Metadata:** read-only.
- **Contents:** read-only for file reads, branch listings, commit history, and ref comparisons.
- **Issues:** read-only for inspection; read and write only if using `github_create_issue`.
- **Pull requests:** read-only for listing pull requests, reading PR metadata, and listing changed files.
- **Actions:** not required by the current tools.

GitHub code search may require additional account or organization authorization depending on the repositories being searched. Never put a token in source code, issue comments, screenshots, or commits. If a token is exposed, revoke it immediately.

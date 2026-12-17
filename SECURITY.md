# Security Policy

## Architecture & Isolation Guarantees

- **100% Offline Execution**: All tools (`translate_tikhub_call`, `diagnose_tikhub_error`, `compare_tikhub_cost`) run purely locally in memory with zero outbound network requests.
- **Zero Runtime Dependencies**: Uses only Node.js built-ins (`node:readline`) or the Python standard library. No third-party packages are installed at runtime.
- **No Credential Collection**: Never reads, stores, or transmits API keys, tokens, cookies, or environment secrets.
- **Read-Only MCP Tools**: Every tool sets `readOnlyHint: true`, `destructiveHint: false`, `idempotentHint: true`, and `openWorldHint: false`.
- **Non-Root Container**: The official `Dockerfile` runs strictly as the unprivileged `node` user.

## Reporting a Vulnerability

Please report any security issues to `datasets@open-data-benchmarks.org` or open a private security advisory on GitHub. We respond within 48 hours.

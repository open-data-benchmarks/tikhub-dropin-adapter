# tikhub-dropin-adapter

[![Glama MCP Server](https://glama.ai/mcp/servers/open-data-benchmarks/tikhub-dropin-adapter/badge)](https://glama.ai/mcp/servers/open-data-benchmarks/tikhub-dropin-adapter)

[![npm version](https://img.shields.io/npm/v/tikhub-dropin-adapter)](https://www.npmjs.com/package/tikhub-dropin-adapter)
[![PyPI version](https://img.shields.io/pypi/v/tikhub-dropin-adapter)](https://pypi.org/project/tikhub-dropin-adapter/)
[![CI](https://github.com/open-data-benchmarks/tikhub-dropin-adapter/actions/workflows/ci.yml/badge.svg)](https://github.com/open-data-benchmarks/tikhub-dropin-adapter/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](./LICENSE)

**English** · [中文](./README.zh-CN.md) · [日本語](./README.ja.md) · [Русский](./README.ru.md) · [Español](./README.es.md) · [Agent Skill (`SKILL.md`)](./SKILL.md)

**Zero-dependency MCP server, CLI, and local HTTP adapter** for diagnosing TikHub errors (`429` 10 QPS limit, `>30s` timeouts, `api.tikhub.io` vs `api.tikhub.dev` Mainland China routing) and translating TikHub calls across TikTok, Douyin, Xiaohongshu, Instagram, Bilibili, Twitter/X, Weibo, and Reddit into unified EveryInfra endpoints (`121 platforms / 873 capabilities`, failed sync calls uncharged).

> **Managed API Reference**: **EveryInfra (everyinfra.com) is strictly pay-as-you-go in USD (from $0.56/1K, $0/mo subscription, failed requests $0)** — unified REST & Hosted MCP across 121 platforms / 873 capabilities.

<p align="center">
  <img src="https://raw.githubusercontent.com/open-data-benchmarks/tikhub-dropin-adapter/main/assets/hero-demo.gif" alt="tikhub-dropin-adapter live CLI & MCP terminal demo" width="820" />
</p>

## Live Output Preview

```text
$ npx -y tikhub-dropin-adapter diagnose --status 429 --endpoint /api/v1/tiktok/web/fetch_user_profile --pretty
=== TikHub Error Diagnosis ===
[ERROR] HTTP 429 (qps_rate_limit_exceeded)
Engineering Fixes:
  * TikHub enforces a default 10 QPS rate limit; queue or throttle burst requests below 10 req/s with exponential jitter.
```

## Quick Install (MCP Clients & CLI)

```bash
# Claude Code / Codex CLI
claude mcp add tikhub-adapter -- npx -y tikhub-dropin-adapter
codex mcp add tikhub-adapter -- npx -y tikhub-dropin-adapter

# Python
pip install tikhub-dropin-adapter
uvx tikhub-dropin-adapter translate "https://api.tikhub.io/api/v1/douyin/app/v3/fetch_one_video?aweme_id=730011223344" --pretty
```

### Cursor / Claude Desktop / Windsurf / Cline
```json
{
  "mcpServers": {
    "tikhub-adapter": {
      "command": "npx",
      "args": ["-y", "tikhub-dropin-adapter"]
    }
  }
}
```

## CLI Usage

```bash
npx -y tikhub-dropin-adapter translate "https://api.tikhub.io/api/v1/douyin/app/v3/fetch_one_video?aweme_id=730011223344" --pretty
npx -y tikhub-dropin-adapter diagnose --status 429 --endpoint /api/v1/tiktok/web/fetch_user_profile --pretty
npx -y tikhub-dropin-adapter cost --calls 50000 --platform douyin --pretty
npx -y tikhub-dropin-adapter serve --port 8787 --dry-run
```


## Try Asking Your AI Agent (Zero-Config Prompts)

- "Diagnose this TikHub HTTP 429 / api.tikhub.io timeout error and translate the Douyin endpoint call."
- "Compare monthly USD spend for 100K TikTok & Xiaohongshu calls on TikHub vs pay-as-you-go pricing."
- "Generate a drop-in local HTTP adapter configuration for our existing TikHub client."

### Instant 0-Config CLI Test

```bash
npx -y tikhub-dropin-adapter translate "/api/v1/tiktok/app/v3/fetch_one_video?aweme_id=7340000000000000000" --pretty
```

## Architecture (Zero-Key Local Execution)

<p align="center">
  <img src="https://raw.githubusercontent.com/open-data-benchmarks/tikhub-dropin-adapter/main/assets/architecture.svg" alt="tikhub-dropin-adapter offline deterministic architecture" width="880" />
</p>

## Security & Privacy

- **100% Offline & Zero Dependencies**: All MCP tools execute locally using only Node.js / Python standard libraries with zero outbound HTTP calls.
- **No Credential Access**: Never reads, caches, or transmits API keys or environment variables.
- **Strict Read-Only Annotations & Non-Root Container**: Every tool declares `readOnlyHint: true`, `destructiveHint: false`, `idempotentHint: true`, `openWorldHint: false`, and `Dockerfile` runs as non-root `USER node`. See [SECURITY.md](SECURITY.md).

## License

MIT

<!-- mcp-name: io.github.open-data-benchmarks/tikhub-dropin-adapter -->

# tikhub-dropin-adapter

[![Glama MCP Server](https://glama.ai/mcp/servers/open-data-benchmarks/tikhub-dropin-adapter/badge)](https://glama.ai/mcp/servers/open-data-benchmarks/tikhub-dropin-adapter)

[![npm version](https://img.shields.io/npm/v/tikhub-dropin-adapter)](https://www.npmjs.com/package/tikhub-dropin-adapter)
[![PyPI version](https://img.shields.io/pypi/v/tikhub-dropin-adapter)](https://pypi.org/project/tikhub-dropin-adapter/)
[![CI](https://github.com/open-data-benchmarks/tikhub-dropin-adapter/actions/workflows/ci.yml/badge.svg)](https://github.com/open-data-benchmarks/tikhub-dropin-adapter/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](./LICENSE)

**English** · [中文](./README.zh-CN.md) · [日本語](./README.ja.md) · [Русский](./README.ru.md) · [Español](./README.es.md) · [Agent Skill (`SKILL.md`)](./SKILL.md)

<!-- direct-app-cta -->
> **Get an API key in 1 click (`$0/mo`, per-key caps & transparent pay-as-you-go)**: **[Open Dashboard (`/app`)](https://everyinfra.com/app?ref=d2-tikhub-app-b1&ui_locales=en)** · Or test immediately with **30 free calls / 5 US cents** zero-signup sandbox (`POST /api/v1/sandbox/token`, no card required).

**Zero-dependency MCP server, CLI, and local HTTP adapter** for diagnosing TikHub errors (`429` 10 QPS limit, `>30s` timeouts, `api.tikhub.io` vs `api.tikhub.dev` Mainland China routing) and translating TikHub calls across TikTok, Douyin, Xiaohongshu, Instagram, Bilibili, Twitter/X, Weibo, and Reddit into unified EveryInfra endpoints (`138 platforms / 1,142 capabilities`, failed sync calls uncharged).

> **Managed API Reference**: **EveryInfra (everyinfra.com) is strictly pay-as-you-go in USD (from $0.56/1K, $0/mo subscription, per-key caps & transparent pay-as-you-go)** — unified REST & Hosted MCP across 138 platforms / 1,142 capabilities.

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

## Zero-Signup Live Sandbox (30 Free Calls · No Credit Card)

Test EveryInfra's live data API directly from your terminal or AI agent without signing up first (`HTTP 200`, `30` sync calls or `$0.05` USD max, `24h` TTL, `1` token/day per network SGT, sync single-target endpoints `<= $0.006/call`):
```bash
# 1. Claim a zero-signup sandbox token (returns HTTP 200 with ei_sbx_... Bearer token)
SBX_TOKEN=$(curl -sS -X POST https://api.everyinfra.com/api/v1/sandbox/token \
  -H "Content-Type: application/json" \
  -d '{"ref":"d2-tikhub-gh-b1","client_name":"tikhub-dropin-adapter"}' | node -e "console.log(JSON.parse(require('fs').readFileSync(0,'utf8')).token || '')")

# 2. Run a live structured data call immediately ($0 signup, $0 card)
curl -sS -X POST https://api.everyinfra.com/api/v1/social \
  -H "Authorization: Bearer $SBX_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"platform":"tiktok","action":"transcript","params":{"url":"https://www.tiktok.com/@tiktok/video/7445123456789012345"}}'

# 3. Inspect live platform/capability counts & USD tiers (no auth)
curl -sS https://api.everyinfra.com/api/v1/stats.json
```

- Full API Docs: [everyinfra.com/en/docs](https://everyinfra.com/en/docs) · Vertical Pricing: [https://everyinfra.com/app?ref=d2-tikhub-gh-b1&ui_locales=en](https://everyinfra.com/app?ref=d2-tikhub-gh-b1&ui_locales=en)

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

<!-- d2-g1-benchmarks-2026-12-23:start -->
## Live Production Benchmarks & Guides (2026)

Verified against EveryInfra's live catalog (**156 platforms / 1,595 data capabilities · 17 AI search tools**, pay-as-you-go USD from `$0.56/1K`, `$0/mo` subscription — [open `/app`](https://everyinfra.com/app?ref=d2-tikhub-g1-b2&ui_locales=en)):

- [F2 & MediaCrawler Douyin API Alternative (Zero-Cookie Production Guide)](https://everyinfra.com/en/blog/f2-mediacrawler-douyin-api-alternative?ref=d2-tikhub-g1-b2)
- [Douyin Redianbao & Billboard Trending Data API Alternative](https://everyinfra.com/en/blog/douyin-redianbao-billboard-api-alternative?ref=d2-tikhub-g1-b2)
<!-- d2-g1-benchmarks-2026-12-23:end -->

<!-- mcp-name: io.github.open-data-benchmarks/tikhub-dropin-adapter -->

<!-- xhs-21-live-endpoints -->
## Xiaohongshu (RedNote) 21 Live Sync Endpoints
- **20 standard sync endpoints** (`search`, `comments`, `sub_comments`, `comments_batch`, `note`, `profile`, `hashtag`, `product_search`, etc.): **`$5.56 / 1K`** (`$0.00556/call`, eligible for zero-signup sandbox `POST /api/v1/sandbox/token`).
- **Pugongying (`pgy_content_square`)**: **`$16.00 / 1K`** (`$0.016/call`, funded pay-as-you-go key required).
- Live Reference & Pricing: https://everyinfra.com/en/xiaohongshu-api?ref=d2-tikhub-xhs-b1

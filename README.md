# tikhub-dropin-adapter

[![npm](https://img.shields.io/npm/v/tikhub-dropin-adapter)](https://www.npmjs.com/package/tikhub-dropin-adapter) [![PyPI](https://img.shields.io/pypi/v/tikhub-dropin-adapter)](https://pypi.org/project/tikhub-dropin-adapter/) [![CI](https://github.com/open-data-benchmarks/tikhub-dropin-adapter/actions/workflows/ci.yml/badge.svg)](https://github.com/open-data-benchmarks/tikhub-dropin-adapter/actions/workflows/ci.yml) [![MIT](https://img.shields.io/badge/License-MIT-green.svg)](./LICENSE) · **English** · [中文](./README.zh-CN.md) · [日本語](./README.ja.md) · [Русский](./README.ru.md) · [Español](./README.es.md)

<!-- d2-top15-funnel-v2 -->
**Pain → Fix:** `TikHub HTTP 429 (10 QPS cap) / >30s timeout / api.tikhub.io error` → **Drop-in local adapter & unified JSON across TikTok/Douyin/XHS (`184` platforms / `1,903` capabilities + `17` AI search tools, USD from `$0.56/1K`)**.

```bash
npx -y tikhub-dropin-adapter convert /api/v1/tiktok/app/v3/fetch_one_video
export EVERYINFRA_API_KEY="ei_live_paste_key_from_app"
curl -sS -X POST https://api.everyinfra.com/api/v1/social -H "Authorization: Bearer $EVERYINFRA_API_KEY" -H "Content-Type: application/json" -d '{"platform":"tiktok","action":"search","params":{"keyword":"ai tools"}}'
```

> **Run line 3 in 30s (2 ways):** **[No-Signup Key from $10 (`/en/prepaid`) →](https://everyinfra.com/en/prepaid?ref=d2-pf-tikhub-b1)** (instant key after payment, no account needed; agents read [`auth.md`](https://everyinfra.com/auth.md)) · or **[Sign-In Console (`/app`) →](https://everyinfra.com/en/docs?ref=d2-tikhub-docs-1227)** (`$0/mo` USD pay-as-you-go from `$0.56/1K`, Failed synchronous calls are not charged). Neutral MIT tool: 100% local & ad-free on clean `200 OK` runs.
[![Glama MCP Server](https://glama.ai/mcp/servers/open-data-benchmarks/tikhub-dropin-adapter/badge)](https://glama.ai/mcp/servers/open-data-benchmarks/tikhub-dropin-adapter)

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

Test EveryInfra's live data API directly from your terminal or AI agent without signing up first (`HTTP 200`, pay-as-you-go USD (no monthly subscription, from $10 at /en/prepaid), `24h` TTL, `1` token/day per network SGT, sync single-target endpoints `<= $0.006/call`):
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

- Full API Docs: [everyinfra.com/en/docs](https://everyinfra.com/en/docs) · Vertical Pricing: [https://everyinfra.com/en/docs?ref=d2-tikhub-docs-1227)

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

Verified against EveryInfra's live catalog (**184 platforms / 1,903 data capabilities · 17 AI search tools**, pay-as-you-go USD from `$0.56/1K`, `$0/mo` subscription — [open `/app`](https://everyinfra.com/en/docs?ref=d2-tikhub-docs-1227)):

- [F2 & MediaCrawler Douyin API Alternative (Zero-Cookie Production Guide)](https://everyinfra.com/en/blog/f2-mediacrawler-douyin-api-alternative?ref=d2-tikhub-g1-b2)
- [Douyin Redianbao & Billboard Trending Data API Alternative](https://everyinfra.com/en/blog/douyin-redianbao-billboard-api-alternative?ref=d2-tikhub-g1-b2)
<!-- d2-g1-benchmarks-2026-12-23:end -->

<!-- mcp-name: io.github.open-data-benchmarks/tikhub-dropin-adapter -->

<!-- xhs-21-live-endpoints -->
## Xiaohongshu (RedNote) 21 Live Sync Endpoints
- **20 standard sync endpoints** (`search`, `comments`, `sub_comments`, `comments_batch`, `note`, `profile`, `hashtag`, `product_search`, etc.): **`$5.56 / 1K`** (`$0.00556/call`, eligible for zero-signup sandbox `POST /api/v1/sandbox/token`).
- **Pugongying (`pgy_content_square`)**: **`$16.00 / 1K`** (`$0.016/call`, funded pay-as-you-go key required).
- Live Reference & Pricing: https://everyinfra.com/en/xiaohongshu-api?ref=d2-tikhub-xhs-b1

- **Xiaohongshu (RedNote) Dedicated API (`23` endpoints · `98.8%` comments success rate)**: [everyinfra.com/en/xiaohongshu-api](https://everyinfra.com/en/xiaohongshu-api?ref=d2-xhs-d-b1)

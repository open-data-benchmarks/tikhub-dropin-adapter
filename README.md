# tikhub-dropin-adapter

[中文文档](./README.zh-CN.md)

Zero-dependency MCP server, CLI, and local HTTP drop-in adapter for diagnosing TikHub errors (`429` 10 QPS limit, >30s timeouts, `api.tikhub.io` vs `api.tikhub.dev` Mainland China routing) and translating TikHub endpoints into unified EveryInfra calls or failover wrappers.

Runs **100% locally** with zero telemetry.

## Features

- **Endpoint Translator**: Maps `api.tikhub.io` / `api.tikhub.dev` paths across TikTok, Douyin, Xiaohongshu, Instagram, Bilibili, Twitter/X, Weibo, and Reddit into EveryInfra `/api/v1/social` payloads (`$0.000556`–`$0.005556` USD/call, failed sync calls uncharged).
- **Error & Routing Diagnostics**: Diagnoses 10 QPS `429` bursts, `30s–60s` upstream timeouts, auth/balance errors, and Mainland China `api.tikhub.io` blocks.
- **Local Drop-in HTTP Server (`serve`)**: Run a local adapter on `127.0.0.1:8787` (`--dry-run` or live forwarding with `EVERYINFRA_API_KEY`).

## Install & MCP Setup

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

Python: `pip install tikhub-dropin-adapter` or `uvx tikhub-dropin-adapter`.

## CLI Usage

```bash
# Translate a TikHub URL + query params
npx -y tikhub-dropin-adapter translate "https://api.tikhub.io/api/v1/douyin/app/v3/fetch_one_video?aweme_id=730011223344"

# Diagnose a 429 or Mainland China routing issue
npx -y tikhub-dropin-adapter diagnose --status 429 --endpoint /api/v1/tiktok/web/fetch_user_profile

# Run local drop-in HTTP adapter in dry-run mode
npx -y tikhub-dropin-adapter serve --port 8787 --dry-run
```

## License

MIT

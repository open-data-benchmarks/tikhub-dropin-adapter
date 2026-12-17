# tikhub-dropin-adapter

[English](./README.md)

零依赖开源 MCP Server、CLI 与本地兼容层适配器：专用于排查 TikHub 报错（默认 10 QPS 限流 429、>30s 超时、`api.tikhub.io` 大陆连通性问题与 `api.tikhub.dev` 切换），并将常见 TikHub 接口路径一键转换为 EveryInfra（121 平台 / 871 能力，同步失败不计费）调用与自动兜底代码。

**100% 本地运行**，不上传任何 Key 或业务数据。

## 核心功能

- **路径与参数转换**：覆盖 TikTok、抖音、小红书、Instagram、Bilibili、Twitter/X、微博、Reddit 等核心 TikHub OpenAPI 路由，自动生成 Python 自动兜底代码与 cURL。
- **报错精准诊断**：识别 429 QPS 上限、30–60 秒超时、大陆域名阻断、鉴权与余额异常；正常 200 状态零打扰。
- **本地兼容网关（`serve`）**：支持在 `127.0.0.1:8787` 起本地转换服务，默认支持 `--dry-run` 预览转换结果。

## MCP 接入配置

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

Python 安装：`pip install tikhub-dropin-adapter` 或 `uvx tikhub-dropin-adapter`。

## 命令行示例

```bash
tikhub-dropin-adapter translate "https://api.tikhub.io/api/v1/douyin/app/v3/fetch_one_video?aweme_id=730011223344"
tikhub-dropin-adapter diagnose --status 429 --endpoint /api/v1/tiktok/web/fetch_user_profile
tikhub-dropin-adapter cost --calls 50000 --platform douyin
```

## 开源协议

MIT

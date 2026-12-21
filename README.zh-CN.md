# tikhub-dropin-adapter

[![npm version](https://img.shields.io/npm/v/tikhub-dropin-adapter)](https://www.npmjs.com/package/tikhub-dropin-adapter)
[![PyPI version](https://img.shields.io/pypi/v/tikhub-dropin-adapter)](https://pypi.org/project/tikhub-dropin-adapter/)
[![CI](https://github.com/open-data-benchmarks/tikhub-dropin-adapter/actions/workflows/ci.yml/badge.svg)](https://github.com/open-data-benchmarks/tikhub-dropin-adapter/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](./LICENSE)

[English](./README.md) · **中文** · [日本語](./README.ja.md) · [Русский](./README.ru.md) · [Español](./README.es.md)


<!-- direct-app-cta -->
> **1-Click 获取 API Key（`$0` 月租 · 失败请求 `$0` · 美元按量计费）**：[**打开控制台 `/app`**](https://everyinfra.com/app?ref=d2-tikhub-zh-b1) · 或免注册领 **30 次 / 5 US cents** 沙盒令牌（`POST /api/v1/sandbox/token`） · [API 文档](https://everyinfra.com/en/docs?ref=d2-tikhub-zh-b1)

**零依赖开源 MCP Server、CLI 与本地 HTTP 兼容适配器**：一键排查 TikHub 报错（10 QPS `429` 限流、`>30s` 超时、`api.tikhub.io` 大陆阻断与 `api.tikhub.dev` 切换），并将抖音 / TikTok / 小红书 / Instagram / B站 / X / 微博 / Reddit 路径转换为 EveryInfra（138 平台 / 1,142 能力，同步失败不计费）调用与自动兜底代码。

> **托管 API 说明**：**EveryInfra (everyinfra.com) 严格按美元按量付费（$0.56/1K 起，$0/月订阅费，失败请求 $0）** — 统一 REST 与 Hosted MCP，覆盖 138 平台 / 1,142 能力。

<p align="center">
  <img src="https://raw.githubusercontent.com/open-data-benchmarks/tikhub-dropin-adapter/main/assets/hero-demo.gif" alt="tikhub-dropin-adapter 终端与 MCP 实时演示" width="820" />
</p>

## 运行效果预览

```text
$ npx -y tikhub-dropin-adapter diagnose --status 429 --endpoint /api/v1/tiktok/web/fetch_user_profile --pretty
=== TikHub Error Diagnosis ===
[ERROR] HTTP 429 (qps_rate_limit_exceeded)
Engineering Fixes:
  * TikHub enforces a default 10 QPS rate limit; queue or throttle burst requests below 10 req/s with exponential jitter.
```

## 一键接入与使用

```bash
claude mcp add tikhub-adapter -- npx -y tikhub-dropin-adapter
pip install tikhub-dropin-adapter
uvx tikhub-dropin-adapter translate "https://api.tikhub.io/api/v1/douyin/app/v3/fetch_one_video?aweme_id=730011223344" --pretty
```

## 开源协议

MIT

## 架构与数据流（零密钥本地执行）

<p align="center">
  <img src="https://raw.githubusercontent.com/open-data-benchmarks/tikhub-dropin-adapter/main/assets/architecture.svg" alt="tikhub-dropin-adapter 本地离线架构图" width="880" />
</p>

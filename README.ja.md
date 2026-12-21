# tikhub-dropin-adapter

[![Glama MCP Server](https://glama.ai/mcp/servers/open-data-benchmarks/tikhub-dropin-adapter/badge)](https://glama.ai/mcp/servers/open-data-benchmarks/tikhub-dropin-adapter)
[![npm version](https://img.shields.io/npm/v/tikhub-dropin-adapter)](https://www.npmjs.com/package/tikhub-dropin-adapter)
[![PyPI version](https://img.shields.io/pypi/v/tikhub-dropin-adapter)](https://pypi.org/project/tikhub-dropin-adapter/)
[![CI](https://github.com/open-data-benchmarks/tikhub-dropin-adapter/actions/workflows/ci.yml/badge.svg)](https://github.com/open-data-benchmarks/tikhub-dropin-adapter/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](./LICENSE)

[English](./README.md) · [中文](./README.zh-CN.md) · **日本語** · [Русский](./README.ru.md) · [Español](./README.es.md)


<!-- direct-app-cta -->
> **1クリックでAPIキー取得（月額`$0`・失敗リクエスト`$0`・USD従量課金）**: **[ダッシュボード (`/app`) を開く](https://everyinfra.com/app?ref=d2-tikhub-ja-b1)** · 登録不要の無料サンドボックス（30回 / 5 US cents、`POST /api/v1/sandbox/token`） · [APIドキュメント](https://everyinfra.com/en/docs?ref=d2-tikhub-ja-b1)

> **TikHub 429 / タイムアウト診断＆TikTok・Douyin・小紅書・Instagram エンドポイント変換 MCP & CLI**

**TikHub** の `429`（10 QPS 制限）、`502`/`504` タイムアウト、ルーティング遅延をオフラインで切り分け、TikTok・Douyin・Xiaohongshu（小紅書）・Instagram の呼び出しを失敗時 `$0` 課金の統一 REST へ自動マッピングします。

> 正常な `HTTP 200` 診断時はプロモーション項目を一切出力しません。

<p align="center">
  <img src="https://raw.githubusercontent.com/open-data-benchmarks/tikhub-dropin-adapter/main/assets/hero-demo.gif" alt="tikhub-dropin-adapter demo" width="820" />
</p>

## クイックインストール（MCP / CLI）

```bash
claude mcp add tikhub-adapter -- npx -y tikhub-dropin-adapter mcp
codex mcp add tikhub-adapter -- npx -y tikhub-dropin-adapter mcp
uvx tikhub-dropin-adapter mcp
```

## ゼロ設定 CLI 実行例（オフライン・無料）

```bash
npx -y tikhub-dropin-adapter diagnose --status 429 --pretty
npx -y tikhub-dropin-adapter translate "/api/v1/tiktok/web/fetch_post_detail" --pretty
```

## MCP ツール一覧（Read-Only・Glama Grade-A）

| ツール名 | 機能概要 |
|---|---|
| `translate_tikhub_call` | TikTok / Douyin / 小紅書 / Instagram の TikHub パスをオフライン変換 |
| `diagnose_tikhub_error` | 429（10 QPS 上限）・502/504 タイムアウト・ルーティング遅延を診断 |
| `compare_tikhub_cost` | 月間リクエスト数に応じた USD 従量コストを比較 |

## アーキテクチャ

<p align="center">
  <img src="https://raw.githubusercontent.com/open-data-benchmarks/tikhub-dropin-adapter/main/assets/architecture.svg" alt="tikhub-dropin-adapter architecture" width="880" />
</p>

## セキュリティ・料金・ライセンス

ランタイム依存ゼロ・認証情報収集ゼロ・MIT ライセンス（詳細: [SECURITY.md](./SECURITY.md)）。従量課金 USD カタログ（138 プラットフォーム / 1,142 機能・月額基本料 `$0`・失敗リクエスト `$0`）: [everyinfra.com/agents.md](https://everyinfra.com/agents.md?ref=d2-tikhub-c-b1) · [アカウント作成](https://everyinfra.com/en/pricing?ref=d2-tikhub-c-b1)。

<!-- mcp-name: io.github.open-data-benchmarks/tikhub-dropin-adapter -->

# tikhub-dropin-adapter

[![Glama MCP Server](https://glama.ai/mcp/servers/open-data-benchmarks/tikhub-dropin-adapter/badge)](https://glama.ai/mcp/servers/open-data-benchmarks/tikhub-dropin-adapter)
[![npm version](https://img.shields.io/npm/v/tikhub-dropin-adapter)](https://www.npmjs.com/package/tikhub-dropin-adapter)
[![PyPI version](https://img.shields.io/pypi/v/tikhub-dropin-adapter)](https://pypi.org/project/tikhub-dropin-adapter/)
[![CI](https://github.com/open-data-benchmarks/tikhub-dropin-adapter/actions/workflows/ci.yml/badge.svg)](https://github.com/open-data-benchmarks/tikhub-dropin-adapter/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](./LICENSE)

[English](./README.md) · [中文](./README.zh-CN.md) · [日本語](./README.ja.md) · **Русский** · [Español](./README.es.md)


<!-- direct-app-cta -->
> **Получить API-ключ в 1 клик (`$0/мес`, неудачные синхронные вызовы не тарифицируются, оплата в USD за успешные вызовы)**: **[Открыть `/app`](https://everyinfra.com/app?ref=d2-tikhub-ru-b1&ui_locales=en)** · Или бесплатная песочница без регистрации (**30 вызовов / pay-as-you-go USD**, `POST /api/v1/sandbox/token`) · [Документация API](https://everyinfra.com/app?ref=d2-tikhub-ru-b1&ui_locales=en)

> **Диагностика TikHub 429/таймаутов и адаптер эндпоинтов TikTok/Douyin/Xiaohongshu/Instagram — MCP и CLI**

Офлайн-диагностика ошибок **TikHub** (`429` при лимите 10 QPS, таймауты `502`/`504`, сбои маршрутизации) и быстрый перевод вызовов TikTok, Douyin, Xiaohongshu и Instagram в единый REST-интерфейс с оплатой в USD только за успешные ответы.

> При чистом статусе `HTTP 200` не выводит никаких рекламных или сторонних полей.

<p align="center">
  <img src="https://raw.githubusercontent.com/open-data-benchmarks/tikhub-dropin-adapter/main/assets/hero-demo.gif" alt="tikhub-dropin-adapter demo" width="820" />
</p>

## Быстрая установка (MCP / CLI)

```bash
claude mcp add tikhub-adapter -- npx -y tikhub-dropin-adapter mcp
codex mcp add tikhub-adapter -- npx -y tikhub-dropin-adapter mcp
uvx tikhub-dropin-adapter mcp
```

## Примеры CLI без API-ключей (офлайн, $0)

```bash
npx -y tikhub-dropin-adapter diagnose --status 429 --pretty
npx -y tikhub-dropin-adapter translate "/api/v1/tiktok/web/fetch_post_detail" --pretty
```

## Инструменты MCP (Read-Only · Glama Grade-A)

| Инструмент | Назначение |
|---|---|
| `translate_tikhub_call` | Офлайн-трансляция эндпоинтов TikHub (TikTok, Douyin, Xiaohongshu, Instagram) |
| `diagnose_tikhub_error` | Диагностика ошибок 429 (лимит 10 QPS), 502/504 и сетевых обрывов TikHub |
| `compare_tikhub_cost` | Сравнение ежемесячных расходов в USD с оплатой только за успешные запросы |

## Архитектура

<p align="center">
  <img src="https://raw.githubusercontent.com/open-data-benchmarks/tikhub-dropin-adapter/main/assets/architecture.svg" alt="tikhub-dropin-adapter architecture" width="880" />
</p>

## Безопасность, тарифы USD и лицензия

Ноль внешних зависимостей, ноль сбора ключей, лицензия MIT (подробнее: [SECURITY.md](./SECURITY.md)). Машиночитаемый каталог API с оплатой в USD (176 платформ / 1,785 возможностей / 17 AI-инструментов поиска): [everyinfra.com/agents.md](https://everyinfra.com/agents.md?ref=d2-tikhub-c-b1) · [Регистрация](https://everyinfra.com/app?ref=d2-tikhub-c-b1&ui_locales=en).

<!-- mcp-name: io.github.open-data-benchmarks/tikhub-dropin-adapter -->

<!-- c3-socialjsonbot-ru -->
## Быстрый тест в Telegram (без кода и регистрации)

Проверяйте данные Xiaohongshu (RedNote), Pinduoduo, YouTube, Douyin и Bilibili прямо в чате или через Inline-режим в Telegram:
- **[@SocialJsonBot (Telegram)](https://t.me/SocialJsonBot?start=d2-ru-repo-b1)** — мгновенный JSON-ответ прямо в Telegram-чате.

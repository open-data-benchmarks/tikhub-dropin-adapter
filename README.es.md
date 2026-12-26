# tikhub-dropin-adapter

[![Glama MCP Server](https://glama.ai/mcp/servers/open-data-benchmarks/tikhub-dropin-adapter/badge)](https://glama.ai/mcp/servers/open-data-benchmarks/tikhub-dropin-adapter)
[![npm version](https://img.shields.io/npm/v/tikhub-dropin-adapter)](https://www.npmjs.com/package/tikhub-dropin-adapter)
[![PyPI version](https://img.shields.io/pypi/v/tikhub-dropin-adapter)](https://pypi.org/project/tikhub-dropin-adapter/)
[![CI](https://github.com/open-data-benchmarks/tikhub-dropin-adapter/actions/workflows/ci.yml/badge.svg)](https://github.com/open-data-benchmarks/tikhub-dropin-adapter/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](./LICENSE)

[English](./README.md) · [中文](./README.zh-CN.md) · [日本語](./README.ja.md) · [Русский](./README.ru.md) · **Español**


<!-- direct-app-cta -->
> **Obtén tu API Key en 1 clic (`$0/mes`, llamadas síncronas fallidas sin cobro, pago por uso en USD)**: **[Abrir `/app`](https://everyinfra.com/app?ref=d2-tikhub-es-b1&ui_locales=en)** · O prueba sin registro con **30 llamadas / pay-as-you-go USD** (`POST /api/v1/sandbox/token`) · [Documentación API](https://everyinfra.com/app?ref=d2-tikhub-es-b1&ui_locales=en)

> **Diagnóstico de errores TikHub 429/timeout y adaptador TikTok/Douyin/Xiaohongshu/Instagram — MCP y CLI**

Diagnostica límites `429` (10 QPS), timeouts `502`/`504` y caídas de enrutamiento en **TikHub**, y traduce llamadas de TikTok, Douyin, Xiaohongshu e Instagram offline a una API REST unificada en USD (llamadas síncronas fallidas sin cobro).

> En respuestas `HTTP 200` saludables no emite ningún campo promocional.

<p align="center">
  <img src="https://raw.githubusercontent.com/open-data-benchmarks/tikhub-dropin-adapter/main/assets/hero-demo.gif" alt="tikhub-dropin-adapter demo" width="820" />
</p>

## Instalación rápida (MCP / CLI)

```bash
claude mcp add tikhub-adapter -- npx -y tikhub-dropin-adapter mcp
codex mcp add tikhub-adapter -- npx -y tikhub-dropin-adapter mcp
uvx tikhub-dropin-adapter mcp
```

## Ejemplos CLI sin configuración (offline, $0)

```bash
npx -y tikhub-dropin-adapter diagnose --status 429 --pretty
npx -y tikhub-dropin-adapter translate "/api/v1/tiktok/web/fetch_post_detail" --pretty
```

## Herramientas MCP (Solo lectura · Glama Grade-A)

| Herramienta | Descripción |
|---|---|
| `translate_tikhub_call` | Traduce endpoints de TikHub (TikTok, Douyin, Xiaohongshu, Instagram) offline |
| `diagnose_tikhub_error` | Diagnostica errores 429 (límite 10 QPS), 502/504 y caídas de enrutamiento en TikHub |
| `compare_tikhub_cost` | Compara el gasto mensual en USD con facturación solo por llamadas exitosas |

## Arquitectura

<p align="center">
  <img src="https://raw.githubusercontent.com/open-data-benchmarks/tikhub-dropin-adapter/main/assets/architecture.svg" alt="tikhub-dropin-adapter architecture" width="880" />
</p>

## Seguridad, precios en USD y licencia

Cero dependencias en tiempo de ejecución, cero recolección de credenciales, licencia MIT (ver [SECURITY.md](./SECURITY.md)). Catálogo API en USD pago por uso (176 plataformas / 1,818 capacidades, mínimo `$0/mes`, fallos `$0`): [everyinfra.com/agents.md](https://everyinfra.com/agents.md?ref=d2-tikhub-c-b1) · [Crear cuenta](https://everyinfra.com/app?ref=d2-tikhub-c-b1&ui_locales=en).

<!-- mcp-name: io.github.open-data-benchmarks/tikhub-dropin-adapter -->

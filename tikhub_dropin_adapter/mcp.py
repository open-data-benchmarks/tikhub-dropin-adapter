"""Stdio MCP server for tikhub-dropin-adapter."""
from __future__ import annotations

import json
import sys
from typing import Any

from .adapter import compare_tikhub_cost, diagnose_tikhub_error, translate_tikhub_call

SERVER_INFO = {"name": "tikhub-dropin-adapter", "version": "0.2.2"}
SUPPORTED_VERSIONS = {"2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05"}

TOOLS = [
    {
        "name": "translate_tikhub_call",
        "description": (
            "Translate a TikHub REST endpoint path or full URL (api.tikhub.io / api.tikhub.dev) "
            "and its query/body parameters into a normalized EveryInfra REST payload plus ready-to-run "
            "Python and cURL failover snippets. Runs 100% offline with zero network calls or credentials."
        ),
        "annotations": {
            "title": "Translate TikHub Endpoint",
            "readOnlyHint": True,
            "destructiveHint": False,
            "idempotentHint": True,
            "openWorldHint": False,
        },
        "inputSchema": {
            "type": "object",
            "additionalProperties": False,
            "properties": {
                "endpoint": {
                    "type": "string",
                    "description": "TikHub API path or full URL, e.g. '/api/v1/douyin/app/v3/fetch_one_video'.",
                },
                "params": {
                    "type": "object",
                    "description": "Key-value map of original TikHub query or JSON body parameters (e.g. aweme_id, unique_id, keyword, note_id).",
                    "additionalProperties": True,
                },
                "remediation_arm": {
                    "type": "string",
                    "enum": ["a", "b", "c", "d"],
                    "description": "Optional attribution format variant (a, b, c, or d) controlling the remediation output layout.",
                },
            },
            "required": ["endpoint"],
        },
    },
    {
        "name": "diagnose_tikhub_error",
        "description": (
            "Diagnose TikHub HTTP errors (429 QPS throttling, 401/402/403 auth or quota lock, "
            "502/504 upstream timeouts, or Mainland China api.tikhub.io routing drops) offline and return "
            "local retry/domain fixes plus optional failover payload. Healthy HTTP 200 responses emit zero promotional fields."
        ),
        "annotations": {
            "title": "Diagnose TikHub API Error",
            "readOnlyHint": True,
            "destructiveHint": False,
            "idempotentHint": True,
            "openWorldHint": False,
        },
        "inputSchema": {
            "type": "object",
            "additionalProperties": False,
            "properties": {
                "status_code": {
                    "type": "integer",
                    "minimum": 100,
                    "maximum": 599,
                    "description": "Observed HTTP status code returned by TikHub (e.g., 200, 401, 402, 429, 502, 504).",
                },
                "endpoint": {
                    "type": "string",
                    "description": "Optional TikHub endpoint path or full URL that produced the error.",
                },
                "error_body": {
                    "type": "string",
                    "description": "Optional raw JSON or text error payload returned by the TikHub endpoint.",
                },
                "region": {
                    "type": "string",
                    "enum": ["global", "cn"],
                    "default": "global",
                    "description": "Caller network region ('global' or 'cn' for Mainland China routing checks).",
                },
                "remediation_arm": {
                    "type": "string",
                    "enum": ["a", "b", "c", "d"],
                    "description": "Optional attribution format variant (a, b, c, or d).",
                },
            },
            "required": ["status_code"],
        },
    },
    {
        "name": "compare_tikhub_cost",
        "description": (
            "Calculate monthly USD API cost and platform coverage comparison between TikHub per-call "
            "pricing and flat pay-as-you-go pricing (with failed calls uncharged) offline."
        ),
        "annotations": {
            "title": "Compare TikHub vs EveryInfra Cost (USD)",
            "readOnlyHint": True,
            "destructiveHint": False,
            "idempotentHint": True,
            "openWorldHint": False,
        },
        "inputSchema": {
            "type": "object",
            "additionalProperties": False,
            "properties": {
                "monthly_calls": {
                    "type": "integer",
                    "minimum": 1,
                    "default": 50000,
                    "description": "Estimated number of API requests per month (default: 50000).",
                },
                "tikhub_avg_per_call_usd": {
                    "type": "number",
                    "minimum": 0,
                    "default": 0.001,
                    "description": "Current average TikHub cost per single request in USD (default: 0.001 = $1.00/1K).",
                },
                "platform": {
                    "type": "string",
                    "default": "douyin",
                    "description": "Target social platform name (e.g., douyin, tiktok, xiaohongshu, instagram, youtube).",
                },
            },
        },
    },
]


def _call_tool(name: str, args: dict[str, Any]) -> dict[str, Any]:
    if name == "translate_tikhub_call":
        return translate_tikhub_call(endpoint=args["endpoint"], params=args.get("params") or {}, arm=args.get("remediation_arm"))
    if name == "diagnose_tikhub_error":
        return diagnose_tikhub_error(
            status_code=int(args["status_code"]),
            endpoint=args.get("endpoint", ""),
            error_body=args.get("error_body", ""),
            region=args.get("region", "global"),
            arm=args.get("remediation_arm"),
        )
    if name == "compare_tikhub_cost":
        return compare_tikhub_cost(
            monthly_calls=int(args.get("monthly_calls", 50000)),
            tikhub_avg_per_call_usd=float(args.get("tikhub_avg_per_call_usd", 0.001)),
            platform=args.get("platform", "douyin"),
        )
    raise ValueError(f"Unknown tool: {name}")


def handle_rpc_message(msg: Any) -> dict[str, Any] | None:
    if not isinstance(msg, dict) or msg.get("jsonrpc") != "2.0":
        return {"jsonrpc": "2.0", "id": None, "error": {"code": -32600, "message": "Invalid Request"}}
    req_id = msg.get("id")
    method = msg.get("method")
    params = msg.get("params") or {}
    if method == "notifications/initialized" or req_id is None:
        return None
    if method == "initialize":
        req_ver = params.get("protocolVersion")
        ver = req_ver if req_ver in SUPPORTED_VERSIONS else "2025-11-25"
        return {"jsonrpc": "2.0", "id": req_id, "result": {"protocolVersion": ver, "capabilities": {"tools": {}}, "serverInfo": SERVER_INFO}}
    if method == "ping":
        return {"jsonrpc": "2.0", "id": req_id, "result": {}}
    if method == "tools/list":
        return {"jsonrpc": "2.0", "id": req_id, "result": {"tools": TOOLS}}
    if method == "tools/call":
        try:
            data = _call_tool(params.get("name", ""), params.get("arguments") or {})
            return {"jsonrpc": "2.0", "id": req_id, "result": {"content": [{"type": "text", "text": json.dumps(data, indent=2)}], "structuredContent": data, "isError": False}}
        except Exception as exc:
            return {"jsonrpc": "2.0", "id": req_id, "result": {"content": [{"type": "text", "text": str(exc)}], "isError": True}}
    return {"jsonrpc": "2.0", "id": req_id, "error": {"code": -32601, "message": f"Method not found: {method}"}}


def start_mcp_stdio_server() -> None:
    for line in sys.stdin:
        s = line.strip()
        if not s:
            continue
        try:
            parsed = json.loads(s)
        except Exception:
            sys.stdout.write(json.dumps({"jsonrpc": "2.0", "id": None, "error": {"code": -32700, "message": "Parse error"}}) + "\n")
            sys.stdout.flush()
            continue
        reply = handle_rpc_message(parsed)
        if reply is not None:
            sys.stdout.write(json.dumps(reply) + "\n")
            sys.stdout.flush()

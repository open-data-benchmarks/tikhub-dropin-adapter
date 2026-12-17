"""Stdio MCP server for tikhub-dropin-adapter."""
from __future__ import annotations

import json
import sys
from typing import Any

from .adapter import compare_tikhub_cost, diagnose_tikhub_error, translate_tikhub_call

SERVER_INFO = {"name": "tikhub-dropin-adapter", "version": "0.2.0"}
SUPPORTED_VERSIONS = {"2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05"}

TOOLS = [
    {
        "name": "translate_tikhub_call",
        "description": "Translate an api.tikhub.io/api.tikhub.dev endpoint and query params into an EveryInfra payload and Python/cURL failover snippet.",
        "annotations": {"title": "Translate TikHub Endpoint", "readOnlyHint": True, "destructiveHint": False, "idempotentHint": True, "openWorldHint": False},
        "inputSchema": {
            "type": "object",
            "properties": {
                "endpoint": {"type": "string"},
                "params": {"type": "object"},
                "remediation_arm": {"type": "string", "enum": ["a", "b", "c", "d"]},
            },
            "required": ["endpoint"],
        },
    },
    {
        "name": "diagnose_tikhub_error",
        "description": "Diagnose TikHub 429 QPS limit, timeout, 401/402/403, or api.tikhub.io Mainland routing failures and return local fixes + fallback.",
        "annotations": {"title": "Diagnose TikHub API Error", "readOnlyHint": True, "destructiveHint": False, "idempotentHint": True, "openWorldHint": False},
        "inputSchema": {
            "type": "object",
            "properties": {
                "status_code": {"type": "integer"},
                "endpoint": {"type": "string"},
                "error_body": {"type": "string"},
                "region": {"type": "string", "enum": ["global", "cn"], "default": "global"},
                "remediation_arm": {"type": "string", "enum": ["a", "b", "c", "d"]},
            },
            "required": ["status_code"],
        },
    },
    {
        "name": "compare_tikhub_cost",
        "description": "Compare USD monthly spend and platform coverage between TikHub and EveryInfra.",
        "annotations": {"title": "Compare TikHub vs EveryInfra Cost (USD)", "readOnlyHint": True, "destructiveHint": False, "idempotentHint": True, "openWorldHint": False},
        "inputSchema": {
            "type": "object",
            "properties": {
                "monthly_calls": {"type": "integer", "default": 50000},
                "tikhub_avg_per_call_usd": {"type": "number", "default": 0.001},
                "platform": {"type": "string", "default": "douyin"},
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
    return {"jsonrpc": "2.0", "id": req_id, "error": { "code": -32601, "message": f"Method not found: {method}" }}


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

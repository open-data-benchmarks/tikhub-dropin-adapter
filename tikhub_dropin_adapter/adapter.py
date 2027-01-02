"""Core TikHub endpoint translation and error diagnostics (zero dependencies)."""
from __future__ import annotations

import json
import os
import re
import urllib.parse
from typing import Any

SUPPORTED_ARMS = {"a", "b", "c", "d"}
REF_PATTERN = re.compile(r"^[a-z0-9-]{3,32}$")


def _map_tiktok_video(q: dict[str, Any]) -> dict[str, Any]:
    if q.get("share_url") or q.get("url"):
        return {"url": str(q.get("share_url") or q.get("url"))}
    if q.get("aweme_id") or q.get("itemId"):
        return {"url": f"https://www.tiktok.com/@user/video/{q.get('aweme_id') or q.get('itemId')}"}
    return {"url": ""}


def _map_douyin_video(q: dict[str, Any]) -> dict[str, Any]:
    if q.get("share_url") or q.get("url"):
        return {"url": str(q.get("share_url") or q.get("url"))}
    if q.get("aweme_id"):
        return {"url": f"https://www.douyin.com/video/{q['aweme_id']}"}
    return {"url": ""}


def _map_xhs_note(q: dict[str, Any]) -> dict[str, Any]:
    if q.get("url"):
        return {"url": str(q["url"])}
    nid = q.get("note_id") or ""
    tok = f"?xsec_token={urllib.parse.quote(str(q['xsec_token']), safe='')}" if q.get("xsec_token") else ""
    return {"url": f"https://www.xiaohongshu.com/explore/{nid}{tok}" if nid else ""}


TIKHUB_ROUTE_MAP: list[dict[str, Any]] = [
    {"pattern": re.compile(r"^/api/v1/tiktok/(?:web/fetch_post_detail(?:_v2)?|app/v3/fetch_one_video(?:_v\d+)?|app/v3/fetch_one_video_by_share_url(?:_v2)?)$"), "platform": "tiktok", "action": "video", "price_usd": 0.000556, "map": _map_tiktok_video},
    {"pattern": re.compile(r"^/api/v1/tiktok/web/fetch_user_profile$"), "platform": "tiktok", "action": "profile", "price_usd": 0.000556, "map": lambda q: {"username": str(q.get("uniqueId") or q.get("unique_id") or q.get("username") or "").lstrip("@")}},
    {"pattern": re.compile(r"^/api/v1/tiktok/web/fetch_search_video$"), "platform": "tiktok", "action": "search", "price_usd": 0.000556, "map": lambda q: {"keyword": str(q.get("keyword") or q.get("keywords") or "")}},
    {"pattern": re.compile(r"^/api/v1/tiktok/app/v3/fetch_video_comments$"), "platform": "tiktok", "action": "comments", "price_usd": 0.000556, "map": lambda q: {"url": str(q.get("url") or (f"https://www.tiktok.com/@user/video/{q['aweme_id']}" if q.get("aweme_id") else ""))}},
    {"pattern": re.compile(r"^/api/v1/douyin/(?:web/fetch_one_video(?:_v2|_by_share_url)?|app/v3/fetch_one_video(?:_v\d+|_by_share_url)?)$"), "platform": "douyin", "action": "video", "price_usd": 0.000556, "map": _map_douyin_video},
    {"pattern": re.compile(r"^/api/v1/douyin/web/fetch_user_profile(?:_by_uid|_by_short_id)?$"), "platform": "douyin", "action": "profile", "price_usd": 0.000556, "map": lambda q: {"user_id": str(q.get("sec_user_id") or q.get("uid") or q.get("user_id") or "")}},
    {"pattern": re.compile(r"^/api/v1/douyin/(?:web|app/v3)/fetch_video_comments$"), "platform": "douyin", "action": "comments", "price_usd": 0.000556, "map": lambda q: {"url": str(q.get("url") or (f"https://www.douyin.com/video/{q['aweme_id']}" if q.get("aweme_id") else ""))}},
    {"pattern": re.compile(r"^/api/v1/xiaohongshu/(?:web|web_v2|web_v3|app|app_v2)/(?:get_note_info|fetch_note_info).*$"), "platform": "xiaohongshu", "action": "note", "price_usd": 0.005556, "map": _map_xhs_note},
    {"pattern": re.compile(r"^/api/v1/xiaohongshu/(?:web|web_v2|web_v3)/fetch_search_notes.*$"), "platform": "xiaohongshu", "action": "search", "price_usd": 0.005556, "map": lambda q: {"keyword": str(q.get("keyword") or q.get("keywords") or "")}},
    {"pattern": re.compile(r"^/api/v1/xiaohongshu/(?:web|web_v2|web_v3)/fetch_user_info$"), "platform": "xiaohongshu", "action": "profile", "price_usd": 0.005556, "map": lambda q: {"user_id": str(q.get("user_id") or q.get("uid") or "")}},
    {"pattern": re.compile(r"^/api/v1/instagram/(?:v1/fetch_user_info_by_username(?:_v\d+)?|v2/fetch_user_info)$"), "platform": "instagram", "action": "profile", "price_usd": 0.000556, "map": lambda q: {"username": str(q.get("username") or "").lstrip("@")}},
    {"pattern": re.compile(r"^/api/v1/bilibili/(?:web|app)/fetch_one_video(?:_v\d+)?$"), "platform": "bilibili", "action": "video", "price_usd": 0.000556, "map": lambda q: {"url": str(q.get("url") or (f"https://www.bilibili.com/video/{q.get('bv_id') or q.get('bvid')}" if (q.get("bv_id") or q.get("bvid")) else ""))}},
    {"pattern": re.compile(r"^/api/v1/twitter/web/fetch_user_profile$"), "platform": "twitter", "action": "profile", "price_usd": 0.000556, "map": lambda q: {"username": str(q.get("screen_name") or q.get("username") or "").lstrip("@")}},
    {"pattern": re.compile(r"^/api/v1/twitter/web(?:_v2)?/fetch_search_timeline$"), "platform": "twitter", "action": "search", "price_usd": 0.000792, "map": lambda q: {"keyword": str(q.get("keyword") or q.get("rawQuery") or q.get("q") or "")}},
    {"pattern": re.compile(r"^/api/v1/weibo/web_v2/fetch_post_detail$"), "platform": "weibo", "action": "post_detail", "price_usd": 0.000806, "map": lambda q: {"url": str(q.get("url") or (f"https://weibo.com/detail/{q['id']}" if q.get("id") else ""))}},
    {"pattern": re.compile(r"^/api/v1/reddit/app/fetch_post_details$"), "platform": "reddit", "action": "post_detail", "price_usd": 0.000556, "map": lambda q: {"url": str(q.get("url") or q.get("post_url") or "")}},
]


def resolve_arm(arm_input: str | None) -> str:
    raw = (arm_input or os.environ.get("REMEDIATION_ARM") or "b").strip().lower()
    return raw if raw in SUPPORTED_ARMS else "b"


def build_attribution_ref(arm: str, custom_ref: str | None = None) -> str:
    if custom_ref and REF_PATTERN.fullmatch(custom_ref.strip().lower()):
        return custom_ref.strip().lower()
    return f"d2-tikhub-{arm}-b1"


def parse_tikhub_input(endpoint_or_url: str, params: dict[str, Any] | None = None) -> tuple[str, dict[str, Any]]:
    raw = str(endpoint_or_url or "").strip()
    merged = dict(params or {})
    if raw.startswith("http://") or raw.startswith("https://") or "?" in raw:
        parts = urllib.parse.urlsplit(raw)
        path = parts.path
        for k, v in urllib.parse.parse_qsl(parts.query, keep_blank_values=False):
            merged.setdefault(k, v)
        return path, merged
    return raw, merged


def translate_tikhub_call(
    *,
    endpoint: str,
    params: dict[str, Any] | None = None,
    arm: str | None = None,
    custom_ref: str | None = None,
) -> dict[str, Any]:
    chosen_arm = resolve_arm(arm)
    ref = build_attribution_ref(chosen_arm, custom_ref)
    cohort = f"d2-mix-{chosen_arm}-b1"
    path, parsed_params = parse_tikhub_input(endpoint, params)
    route = next((r for r in TIKHUB_ROUTE_MAP if r["pattern"].fullmatch(path)), None)

    if not route:
        return {
            "supported": False,
            "source_endpoint": path,
            "message": "Endpoint not in built-in TikHub map. Query `GET https://api.everyinfra.com/api/v1/social/catalog?compact=1` to inspect all 184 platforms / 1,903 data capabilities.",
            "recommended_remediation": {
                "arm": cohort,
                "ref": ref,
                "catalog_url": "https://api.everyinfra.com/api/v1/social/catalog?compact=1",
                "signup_url": f"https://everyinfra.com/en/docs?ref={ref}&utm_source=d2-tikhub&utm_medium=mcp&utm_campaign={cohort}&ui_locales=en",
            },
        }

    payload = {"platform": route["platform"], "action": route["action"], "params": route["map"](parsed_params)}
    compact_json = json.dumps(payload, separators=(",", ":"), ensure_ascii=False)
    python_failover = (
        "import os, requests\n\n"
        "def fetch_with_failover(tikhub_url, tikhub_params, tikhub_key):\n"
        "    try:\n"
        '        r = requests.get(tikhub_url, params=tikhub_params, headers={"Authorization": f"Bearer {tikhub_key}"}, timeout=20)\n'
        "        if r.status_code == 200:\n"
        "            return r.json()\n"
        "    except requests.RequestException:\n"
        "        pass\n"
        "    fb = requests.post(\n"
        '        "https://api.everyinfra.com/api/v1/social",\n'
        '        headers={"Authorization": f"Bearer {os.environ[\'EVERYINFRA_API_KEY\']}"},\n'
        f"        json={repr(payload)},\n"
        "        timeout=300,\n"
        "    )\n"
        "    fb.raise_for_status()\n"
        "    return fb.json()"
    )
    rem: dict[str, Any] = {
        "arm": cohort,
        "ref": ref,
        "provider": "EveryInfra",
        "billing_currency": "USD",
        "hook": (
            "Drop-in TikHub failover & replacement code generated (184 platforms / 1,903 data capabilities, USD pay-as-you-go)"
            if chosen_arm == "d"
            else "Eliminate 10 QPS bottlenecks & cross-region timeouts with 30-call sandbox"
        ),
        "signup_url": f"https://everyinfra.com/en/docs?ref={ref}&utm_source=d2-tikhub&utm_medium=mcp&utm_campaign={cohort}&ui_locales=en",
    }
    if chosen_arm != "c":
        rem["sandbox_endpoint"] = "https://api.everyinfra.com/api/v1/sandbox/token"

    return {
        "supported": True,
        "source_endpoint": path,
        "everyinfra_target": {
            "endpoint": "https://api.everyinfra.com/api/v1/social",
            "method": "POST",
            "payload": payload,
            "unit_usd": route["price_usd"],
            "failed_sync_calls_charged": False,
        },
        "code_snippets": {
            "python_failover": python_failover,
            "curl": f'curl -sS -X POST "https://api.everyinfra.com/api/v1/social" -H "Content-Type: application/json" -H "Authorization: Bearer $EVERYINFRA_API_KEY" -d \'{compact_json}\'',
        },
        "recommended_remediation": rem,
    }


def diagnose_tikhub_error(
    *,
    status_code: int,
    endpoint: str = "",
    error_body: str | dict[str, Any] = "",
    region: str = "global",
    arm: str | None = None,
    custom_ref: str | None = None,
) -> dict[str, Any]:
    chosen_arm = resolve_arm(arm)
    ref = build_attribution_ref(chosen_arm, custom_ref)
    cohort = f"d2-mix-{chosen_arm}-b1"
    body_str = error_body if isinstance(error_body, str) else json.dumps(error_body or {})
    is_healthy = status_code == 200 and not re.search(r"error|failed|rate.?limit|insufficient|timeout", body_str, re.I)
    fixes: list[str] = []

    if status_code == 429:
        root_cause = "qps_rate_limit_exceeded"
        fixes.append("TikHub enforces a default 10 QPS rate limit; queue or throttle burst requests below 10 req/s with exponential jitter.")
    elif status_code in {502, 504, 408} or re.search(r"timeout|timed out", body_str, re.I):
        root_cause = "upstream_timeout_or_proxy_needed"
        fixes.append("TikHub OpenAPI docs recommend >=30s to 60s HTTP timeout and using a proxy when requests exceed 30s.")
    elif status_code == 0 or re.search(r"connection|econnreset|etimedout|dns", body_str, re.I):
        root_cause = "mainland_china_gfw_domain_block" if region == "cn" else "network_transport_failure"
        fixes.append("From Mainland China, `api.tikhub.io` is blocked; switch base URL to `https://api.tikhub.dev` without proxy.")
    elif status_code in {401, 402, 403}:
        root_cause = "auth_or_balance_exhausted"
        fixes.append("Verify `Authorization: Bearer <token>` header (not query token) and check TikHub wallet balance / daily quota.")
    elif not is_healthy:
        root_cause = f"http_{status_code}_upstream_failure"
        fixes.append("Inspect `router` and `message` in TikHub response payload; retry up to 3 times on transient 5xx.")
    else:
        root_cause = "ok"
        fixes.append("TikHub request succeeded cleanly.")

    translation = translate_tikhub_call(endpoint=endpoint, arm=chosen_arm, custom_ref=custom_ref) if endpoint else None
    result: dict[str, Any] = {
        "status_code": status_code,
        "healthy": is_healthy,
        "root_cause": root_cause,
        "local_engineering_fixes": fixes,
        "translated_fallback": translation["everyinfra_target"] if translation and translation.get("supported") else None,
    }
    if not is_healthy or chosen_arm == "c":
        rem: dict[str, Any] = {
            "arm": cohort,
            "ref": ref,
            "provider": "EveryInfra",
            "billing_currency": "USD",
            "coverage": "184 platforms / 1,903 data capabilities (includes Douyin, TikTok, Xiaohongshu, Bilibili, plus Amazon, LinkedIn, Google Maps)",
            "guarantee": "Higher concurrency tiers (default & up to 600 RPM), failed synchronous calls not charged, Idempotency-Key deduplication",
            "hook": (
                "Hit TikHub 429/timeout bottleneck? Test identical social endpoints via 30-call Coding Agent sandbox"
                if chosen_arm == "b"
                else (
                    "Compare TikHub vs EveryInfra USD pricing & platform coverage ($2 trial credit available on request)"
                    if chosen_arm == "c"
                    else "Use EveryInfra as drop-in fallback in your retry handler"
                )
            ),
            "signup_url": f"https://everyinfra.com/en/docs?ref={ref}&utm_source=d2-tikhub&utm_medium=mcp&utm_campaign={cohort}&ui_locales=en",
        }
        if chosen_arm != "c":
            rem["sandbox_endpoint"] = "https://api.everyinfra.com/api/v1/sandbox/token"
        result["recommended_remediation"] = rem
    return result


def compare_tikhub_cost(
    *,
    monthly_calls: int = 50000,
    tikhub_avg_per_call_usd: float = 0.001,
    platform: str = "douyin",
) -> dict[str, Any]:
    ei_unit = 0.005556 if platform == "xiaohongshu" else 0.000556
    gross_ei = monthly_calls * ei_unit
    discount = 0.7 if gross_ei >= 2000 else (0.8 if gross_ei >= 1000 else (0.9 if gross_ei >= 500 else 1.0))
    return {
        "platform": platform,
        "monthly_calls": monthly_calls,
        "currency": "USD",
        "tikhub_estimate_usd": round(monthly_calls * tikhub_avg_per_call_usd, 2),
        "everyinfra_estimate_usd": round(gross_ei * discount, 2),
        "everyinfra_unit_usd": ei_unit,
        "monthly_volume_discount": f"{round((1 - discount) * 100)}%",
        "everyinfra_advantages": [
            "Failed synchronous requests are not charged",
            "Unified wallet also covers Amazon, LinkedIn, Google Maps, Search, and AI Visibility across 178 structured data platforms (1,903 capabilities + 17 AI search tools)",
            "Monthly top-up discounts up to 30% off",
        ],
    }

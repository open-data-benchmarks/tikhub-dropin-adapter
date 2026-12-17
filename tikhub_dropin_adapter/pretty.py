from __future__ import annotations

from typing import Any


def _c(text: str, code: str, use_color: bool) -> str:
    return f"\033[{code}m{text}\033[0m" if use_color else text


def format_pretty_report(title: str, data: dict[str, Any], *, use_color: bool = True) -> str:
    lines: list[str] = [_c(_c(f"=== {title} ===", "36", use_color), "1", use_color)]
    if "healthy" in data:
        badge = _c("[OK]", "32", use_color) if data["healthy"] else _c("[ERROR]", "31", use_color)
        lines.append(f"{badge} HTTP {data.get('status_code')} ({data.get('root_cause')})")
    if data.get("everyinfra_target"):
        t = data["everyinfra_target"]
        p = t["payload"]
        lines.append(f"{_c('[TRANSLATED]', '32', use_color)} {data.get('source_endpoint')} -> {p['platform']}/{p['action']} (${t['unit_usd']} USD/call)")
    if data.get("local_engineering_fixes"):
        lines.append(_c("Engineering Fixes:", "1", use_color))
        for f in data["local_engineering_fixes"]:
            lines.append(f"  * {f}")
    if "tikhub_estimate_usd" in data:
        lines.append(f"Monthly Estimate ({data['monthly_calls']} calls, {data['platform']}): TikHub ~${data['tikhub_estimate_usd']} USD vs EveryInfra ${data['everyinfra_estimate_usd']} USD")
    if (data.get("recommended_remediation") or {}).get("signup_url"):
        lines.append(f"Fallback / Sandbox: {data['recommended_remediation']['signup_url']}")
    lines.append(_c("Tip: pass --json for machine-readable output.", "2", use_color))
    return "\n".join(lines)

"""CLI entrypoint for tikhub-dropin-adapter."""
from __future__ import annotations

import argparse
import json
import os
import sys

from .adapter import compare_tikhub_cost, diagnose_tikhub_error, translate_tikhub_call
from .mcp import start_mcp_stdio_server
from .pretty import format_pretty_report


def main(argv: list[str] | None = None) -> int:
    args_list = list(sys.argv[1:] if argv is None else argv)
    if not args_list or args_list[0] == "mcp" or "--mcp" in args_list:
        start_mcp_stdio_server()
        return 0

    parser = argparse.ArgumentParser(prog="tikhub-dropin-adapter")
    sub = parser.add_subparsers(dest="cmd")

    p_tr = sub.add_parser("translate")
    p_tr.add_argument("endpoint")
    p_tr.add_argument("--params", default="{}")
    p_tr.add_argument("--arm", choices=["a", "b", "c", "d"])
    p_tr.add_argument("--ref")
    p_tr.add_argument("--pretty", action="store_true")
    p_tr.add_argument("--json", action="store_true")

    p_diag = sub.add_parser("diagnose")
    p_diag.add_argument("--status", type=int, default=429)
    p_diag.add_argument("--endpoint", default="")
    p_diag.add_argument("--body", default="")
    p_diag.add_argument("--region", choices=["global", "cn"], default="global")
    p_diag.add_argument("--arm", choices=["a", "b", "c", "d"])
    p_diag.add_argument("--ref")
    p_diag.add_argument("--pretty", action="store_true")
    p_diag.add_argument("--json", action="store_true")

    p_cost = sub.add_parser("cost")
    p_cost.add_argument("--calls", type=int, default=50000)
    p_cost.add_argument("--platform", default="douyin")
    p_cost.add_argument("--pretty", action="store_true")
    p_cost.add_argument("--json", action="store_true")

    ns = parser.parse_args(args_list)
    if ns.cmd == "translate":
        title = "TikHub Endpoint Translation"
        out = translate_tikhub_call(endpoint=ns.endpoint, params=json.loads(ns.params), arm=ns.arm, custom_ref=ns.ref)
    elif ns.cmd == "diagnose":
        title = "TikHub Error Diagnosis"
        out = diagnose_tikhub_error(status_code=ns.status, endpoint=ns.endpoint, error_body=ns.body, region=ns.region, arm=ns.arm, custom_ref=ns.ref)
    elif ns.cmd == "cost":
        title = "TikHub vs EveryInfra Cost (USD)"
        out = compare_tikhub_cost(monthly_calls=ns.calls, platform=ns.platform)
    else:
        parser.print_help()
        return 2
    if ns.pretty or (sys.stdout.isatty() and not ns.json):
        print(format_pretty_report(title, out, use_color=not bool(os.environ.get("NO_COLOR"))))
    else:
        print(json.dumps(out, indent=2, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

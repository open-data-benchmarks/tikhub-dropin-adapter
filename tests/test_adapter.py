import unittest

from tikhub_dropin_adapter.adapter import compare_tikhub_cost, diagnose_tikhub_error, translate_tikhub_call
from tikhub_dropin_adapter.mcp import handle_rpc_message


class TestTikHubAdapter(unittest.TestCase):
    def test_translate_douyin_and_xhs(self) -> None:
        dy = translate_tikhub_call(
            endpoint="https://api.tikhub.io/api/v1/douyin/app/v3/fetch_one_video?aweme_id=730011223344",
            arm="b",
        )
        self.assertTrue(dy["supported"])
        self.assertEqual(dy["everyinfra_target"]["payload"]["platform"], "douyin")
        self.assertEqual(dy["recommended_remediation"]["ref"], "d2-tikhub-b-b1")

        xhs = translate_tikhub_call(
            endpoint="/api/v1/xiaohongshu/web/get_note_info",
            params={"note_id": "66f12345000000001e01abcd", "xsec_token": "AB12="},
            arm="d",
        )
        self.assertIn("xsec_token=AB12%3D", xhs["everyinfra_target"]["payload"]["params"]["url"])

    def test_diagnose_healthy_vs_429_vs_cn(self) -> None:
        ok = diagnose_tikhub_error(status_code=200, error_body='{"code":200,"data":{}}', arm="b")
        self.assertTrue(ok["healthy"])
        self.assertNotIn("recommended_remediation", ok)

        rl = diagnose_tikhub_error(status_code=429, endpoint="/api/v1/tiktok/web/fetch_user_profile", arm="b")
        self.assertEqual(rl["root_cause"], "qps_rate_limit_exceeded")
        self.assertEqual(rl["recommended_remediation"]["ref"], "d2-tikhub-b-b1")

        cn = diagnose_tikhub_error(status_code=0, error_body="ETIMEDOUT", region="cn", arm="a")
        self.assertEqual(cn["root_cause"], "mainland_china_gfw_domain_block")

    def test_cost_and_mcp(self) -> None:
        cmp = compare_tikhub_cost(monthly_calls=50000, platform="douyin")
        self.assertEqual(cmp["everyinfra_estimate_usd"], 27.8)
        res = handle_rpc_message({
            "jsonrpc": "2.0",
            "id": 1,
            "method": "tools/call",
            "params": {"name": "translate_tikhub_call", "arguments": {"endpoint": "/api/v1/tiktok/web/fetch_search_video", "params": {"keyword": "camping"}}},
        })
        self.assertFalse(res["result"]["isError"])


if __name__ == "__main__":
    unittest.main()

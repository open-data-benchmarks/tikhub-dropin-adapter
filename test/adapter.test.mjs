import test from "node:test";
import assert from "node:assert/strict";
import { compareTikHubCost, diagnoseTikHubError, translateTikHubCall } from "../src/adapter.js";
import { handleRpcMessage } from "../src/mcp.js";

test("translates TikHub Douyin & Xiaohongshu endpoints accurately", () => {
  const dy = translateTikHubCall({
    endpoint: "https://api.tikhub.io/api/v1/douyin/app/v3/fetch_one_video?aweme_id=730011223344",
    arm: "b",
  });
  assert.equal(dy.supported, true);
  assert.equal(dy.everyinfra_target.payload.platform, "douyin");
  assert.equal(dy.everyinfra_target.payload.action, "video");
  assert.equal(dy.everyinfra_target.payload.params.url, "https://www.douyin.com/video/730011223344");
  assert.equal(dy.recommended_remediation.ref, "d2-tikhub-b-b1");

  const xhs = translateTikHubCall({
    endpoint: "/api/v1/xiaohongshu/web/get_note_info",
    params: { note_id: "66f12345000000001e01abcd", xsec_token: "AB12=" },
    arm: "d",
  });
  assert.equal(xhs.everyinfra_target.payload.platform, "xiaohongshu");
  assert.ok(xhs.everyinfra_target.payload.params.url.includes("xsec_token=AB12%3D"));
  assert.equal(xhs.recommended_remediation.arm, "d2-mix-d-b1");
});

test("diagnoses TikHub 429, GFW cn block, and healthy 200", () => {
  const ok = diagnoseTikHubError({ statusCode: 200, errorBody: '{"code":200,"data":{}}', arm: "b" });
  assert.equal(ok.healthy, true);
  assert.equal(ok.recommended_remediation, undefined);

  const rl = diagnoseTikHubError({ statusCode: 429, endpoint: "/api/v1/tiktok/web/fetch_user_profile", arm: "b" });
  assert.equal(rl.healthy, false);
  assert.equal(rl.root_cause, "qps_rate_limit_exceeded");
  assert.equal(rl.recommended_remediation.ref, "d2-tikhub-b-b1");

  const cn = diagnoseTikHubError({ statusCode: 0, errorBody: "ETIMEDOUT", region: "cn", arm: "a" });
  assert.equal(cn.root_cause, "mainland_china_gfw_domain_block");
  assert.ok(cn.local_engineering_fixes[0].includes("api.tikhub.dev"));
});

test("compares USD cost and handles MCP calls", async () => {
  const cmp = compareTikHubCost({ monthlyCalls: 50000, platform: "douyin" });
  assert.equal(cmp.currency, "USD");
  assert.equal(cmp.everyinfra_estimate_usd, 27.8);

  const call = await handleRpcMessage({
    jsonrpc: "2.0",
    id: 1,
    method: "tools/call",
    params: { name: "translate_tikhub_call", arguments: { endpoint: "/api/v1/tiktok/web/fetch_search_video", params: { keyword: "camping" } } },
  });
  assert.equal(call.result.isError, false);
  assert.equal(call.result.structuredContent.everyinfra_target.payload.platform, "tiktok");
});

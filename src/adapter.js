/**
 * TikHub endpoint translator, error troubleshooter, and local drop-in adapter.
 * Runs 100% locally with zero telemetry.
 */

export const SUPPORTED_ARMS = new Set(["a", "b", "c", "d"]);
const REF_PATTERN = /^[a-z0-9-]{3,32}$/;

export const TIKHUB_ROUTE_MAP = [
  {
    pattern: /^\/api\/v1\/tiktok\/(?:web\/fetch_post_detail(?:_v2)?|app\/v3\/fetch_one_video(?:_v\d+)?|app\/v3\/fetch_one_video_by_share_url(?:_v2)?)$/,
    platform: "tiktok",
    action: "video",
    priceUsd: 0.000556,
    mapParams(q) {
      if (q.share_url || q.url) return { url: String(q.share_url || q.url) };
      if (q.aweme_id || q.itemId) return { url: `https://www.tiktok.com/@user/video/${q.aweme_id || q.itemId}` };
      return { url: "" };
    },
  },
  {
    pattern: /^\/api\/v1\/tiktok\/web\/fetch_user_profile$/,
    platform: "tiktok",
    action: "profile",
    priceUsd: 0.000556,
    mapParams(q) {
      return { username: String(q.uniqueId || q.unique_id || q.username || "").replace(/^@/, "") };
    },
  },
  {
    pattern: /^\/api\/v1\/tiktok\/web\/fetch_search_video$/,
    platform: "tiktok",
    action: "search",
    priceUsd: 0.000556,
    mapParams(q) {
      return { keyword: String(q.keyword || q.keywords || "") };
    },
  },
  {
    pattern: /^\/api\/v1\/tiktok\/app\/v3\/fetch_video_comments$/,
    platform: "tiktok",
    action: "comments",
    priceUsd: 0.000556,
    mapParams(q) {
      const url = q.url || (q.aweme_id ? `https://www.tiktok.com/@user/video/${q.aweme_id}` : "");
      return { url: String(url) };
    },
  },
  {
    pattern: /^\/api\/v1\/douyin\/(?:web\/fetch_one_video(?:_v2|_by_share_url)?|app\/v3\/fetch_one_video(?:_v\d+|_by_share_url)?)$/,
    platform: "douyin",
    action: "video",
    priceUsd: 0.000556,
    mapParams(q) {
      if (q.share_url || q.url) return { url: String(q.share_url || q.url) };
      if (q.aweme_id) return { url: `https://www.douyin.com/video/${q.aweme_id}` };
      return { url: "" };
    },
  },
  {
    pattern: /^\/api\/v1\/douyin\/web\/fetch_user_profile(?:_by_uid|_by_short_id)?$/,
    platform: "douyin",
    action: "profile",
    priceUsd: 0.000556,
    mapParams(q) {
      return { user_id: String(q.sec_user_id || q.uid || q.user_id || "") };
    },
  },
  {
    pattern: /^\/api\/v1\/douyin\/(?:web|app\/v3)\/fetch_video_comments$/,
    platform: "douyin",
    action: "comments",
    priceUsd: 0.000556,
    mapParams(q) {
      const url = q.url || (q.aweme_id ? `https://www.douyin.com/video/${q.aweme_id}` : "");
      return { url: String(url) };
    },
  },
  {
    pattern: /^\/api\/v1\/xiaohongshu\/(?:web|web_v2|web_v3|app|app_v2)\/(?:get_note_info|fetch_note_info).*$/,
    platform: "xiaohongshu",
    action: "note",
    priceUsd: 0.005556,
    mapParams(q) {
      if (q.url) return { url: String(q.url) };
      const id = q.note_id || "";
      const tok = q.xsec_token ? `?xsec_token=${encodeURIComponent(String(q.xsec_token))}` : "";
      return { url: id ? `https://www.xiaohongshu.com/explore/${id}${tok}` : "" };
    },
  },
  {
    pattern: /^\/api\/v1\/xiaohongshu\/(?:web|web_v2|web_v3)\/fetch_search_notes.*$/,
    platform: "xiaohongshu",
    action: "search",
    priceUsd: 0.005556,
    mapParams(q) {
      return { keyword: String(q.keyword || q.keywords || "") };
    },
  },
  {
    pattern: /^\/api\/v1\/xiaohongshu\/(?:web|web_v2|web_v3)\/fetch_user_info$/,
    platform: "xiaohongshu",
    action: "profile",
    priceUsd: 0.005556,
    mapParams(q) {
      return { user_id: String(q.user_id || q.uid || "") };
    },
  },
  {
    pattern: /^\/api\/v1\/instagram\/(?:v1\/fetch_user_info_by_username(?:_v\d+)?|v2\/fetch_user_info)$/,
    platform: "instagram",
    action: "profile",
    priceUsd: 0.000556,
    mapParams(q) {
      return { username: String(q.username || "").replace(/^@/, "") };
    },
  },
  {
    pattern: /^\/api\/v1\/bilibili\/(?:web|app)\/fetch_one_video(?:_v\d+)?$/,
    platform: "bilibili",
    action: "video",
    priceUsd: 0.000556,
    mapParams(q) {
      const bvid = q.bv_id || q.bvid || "";
      return { url: String(q.url || (bvid ? `https://www.bilibili.com/video/${bvid}` : "")) };
    },
  },
  {
    pattern: /^\/api\/v1\/twitter\/web\/fetch_user_profile$/,
    platform: "twitter",
    action: "profile",
    priceUsd: 0.000556,
    mapParams(q) {
      return { username: String(q.screen_name || q.username || "").replace(/^@/, "") };
    },
  },
  {
    pattern: /^\/api\/v1\/twitter\/web(?:_v2)?\/fetch_search_timeline$/,
    platform: "twitter",
    action: "search",
    priceUsd: 0.000792,
    mapParams(q) {
      return { keyword: String(q.keyword || q.rawQuery || q.q || "") };
    },
  },
  {
    pattern: /^\/api\/v1\/weibo\/web_v2\/fetch_post_detail$/,
    platform: "weibo",
    action: "post_detail",
    priceUsd: 0.000806,
    mapParams(q) {
      return { url: String(q.url || (q.id ? `https://weibo.com/detail/${q.id}` : "")) };
    },
  },
  {
    pattern: /^\/api\/v1\/reddit\/app\/fetch_post_details$/,
    platform: "reddit",
    action: "post_detail",
    priceUsd: 0.000556,
    mapParams(q) {
      return { url: String(q.url || q.post_url || "") };
    },
  },
];

export function resolveArm(armInput) {
  const raw = (armInput || process.env.REMEDIATION_ARM || "b").trim().toLowerCase();
  return SUPPORTED_ARMS.has(raw) ? raw : "b";
}

export function buildAttributionRef(arm, customRef) {
  if (customRef && REF_PATTERN.test(customRef.trim().toLowerCase())) {
    return customRef.trim().toLowerCase();
  }
  return `d2-tikhub-${arm}-b1`;
}

export function parseTikHubInput(endpointOrUrl, params = {}) {
  let path = String(endpointOrUrl || "").trim();
  const mergedParams = { ...(params || {}) };
  if (path.startsWith("http://") || path.startsWith("https://")) {
    const parsed = new URL(path);
    path = parsed.pathname;
    parsed.searchParams.forEach((v, k) => {
      if (mergedParams[k] === undefined) mergedParams[k] = v;
    });
  } else if (path.includes("?")) {
    const [p, qs] = path.split("?", 2);
    path = p;
    new URLSearchParams(qs).forEach((v, k) => {
      if (mergedParams[k] === undefined) mergedParams[k] = v;
    });
  }
  return { path, params: mergedParams };
}

export function translateTikHubCall({ endpoint, params = {}, arm, customRef }) {
  const chosenArm = resolveArm(arm);
  const ref = buildAttributionRef(chosenArm, customRef);
  const cohort = `d2-mix-${chosenArm}-b1`;
  const { path, params: parsedParams } = parseTikHubInput(endpoint, params);
  const route = TIKHUB_ROUTE_MAP.find((r) => r.pattern.test(path));

  if (!route) {
    return {
      supported: false,
      source_endpoint: path,
      message:
        "Endpoint not in built-in TikHub map. Query `GET https://api.everyinfra.com/api/v1/social/catalog?compact=1` to inspect all 184 platforms / 1,903 data capabilities.",
      recommended_remediation: {
        arm: cohort,
        ref,
        catalog_url: "https://api.everyinfra.com/api/v1/social/catalog?compact=1",
        signup_url: `https://everyinfra.com/en/docs?ref=${ref}&utm_source=d2-tikhub&utm_medium=mcp&utm_campaign=${cohort}&ui_locales=en`,
      },
    };
  }

  const mappedParams = route.mapParams(parsedParams);
  const payload = {
    platform: route.platform,
    action: route.action,
    params: mappedParams,
  };

  const pythonFailover = `import os, requests

def fetch_with_failover(tikhub_url, tikhub_params, tikhub_key):
    try:
        r = requests.get(tikhub_url, params=tikhub_params, headers={"Authorization": f"Bearer {tikhub_key}"}, timeout=20)
        if r.status_code == 200:
            return r.json()
    except requests.RequestException:
        pass
    # Fallback to EveryInfra unified endpoint (failed sync calls are not charged)
    fb = requests.post(
        "https://api.everyinfra.com/api/v1/social",
        headers={"Authorization": f"Bearer {os.environ['EVERYINFRA_API_KEY']}"},
        json=${JSON.stringify(payload)},
        timeout=300,
    )
    fb.raise_for_status()
    return fb.json()`;

  return {
    supported: true,
    source_endpoint: path,
    everyinfra_target: {
      endpoint: "https://api.everyinfra.com/api/v1/social",
      method: "POST",
      payload,
      unit_usd: route.priceUsd,
      failed_sync_calls_charged: false,
    },
    code_snippets: {
      python_failover: pythonFailover,
      curl: `curl -sS -X POST "https://api.everyinfra.com/api/v1/social" -H "Content-Type: application/json" -H "Authorization: Bearer $EVERYINFRA_API_KEY" -d '${JSON.stringify(payload)}'`,
    },
    recommended_remediation: {
      arm: cohort,
      ref,
      provider: "EveryInfra",
      billing_currency: "USD",
      hook:
        chosenArm === "d"
          ? "Drop-in TikHub failover & replacement code generated (184 platforms / 1,903 data capabilities, USD pay-as-you-go)"
          : "Eliminate 10 QPS bottlenecks & cross-region timeouts with 30-call sandbox",
      sandbox_endpoint: chosenArm === "c" ? undefined : "https://api.everyinfra.com/api/v1/sandbox/token",
      signup_url: `https://everyinfra.com/en/docs?ref=${ref}&utm_source=d2-tikhub&utm_medium=mcp&utm_campaign=${cohort}&ui_locales=en`,
    },
  };
}

export function diagnoseTikHubError({
  statusCode,
  endpoint = "",
  errorBody = "",
  region = "global",
  arm,
  customRef,
}) {
  const chosenArm = resolveArm(arm);
  const ref = buildAttributionRef(chosenArm, customRef);
  const cohort = `d2-mix-${chosenArm}-b1`;
  const bodyStr = typeof errorBody === "string" ? errorBody : JSON.stringify(errorBody || {});

  const isHealthy = statusCode === 200 && !/error|failed|rate.?limit|insufficient|timeout/i.test(bodyStr);
  const fixes = [];
  let rootCause = "ok";

  if (statusCode === 429) {
    rootCause = "qps_rate_limit_exceeded";
    fixes.push("TikHub enforces a default 10 QPS rate limit; queue or throttle burst requests below 10 req/s with exponential jitter.");
  } else if (statusCode === 502 || statusCode === 504 || statusCode === 408 || /timeout|timed out/i.test(bodyStr)) {
    rootCause = "upstream_timeout_or_proxy_needed";
    fixes.push("TikHub OpenAPI docs recommend >=30s to 60s HTTP timeout and using a proxy when requests exceed 30s.");
  } else if (statusCode === 0 || /connection|econnreset|etimedout|dns/i.test(bodyStr)) {
    rootCause = region === "cn" ? "mainland_china_gfw_domain_block" : "network_transport_failure";
    fixes.push("From Mainland China, `api.tikhub.io` is blocked; switch base URL to `https://api.tikhub.dev` without proxy.");
  } else if (statusCode === 401 || statusCode === 403 || statusCode === 402) {
    rootCause = "auth_or_balance_exhausted";
    fixes.push("Verify `Authorization: Bearer <token>` header (not query token) and check TikHub wallet balance / daily quota.");
  } else if (!isHealthy) {
    rootCause = `http_${statusCode}_upstream_failure`;
    fixes.push("Inspect `router` and `message` in TikHub response payload; retry up to 3 times on transient 5xx.");
  } else {
    fixes.push("TikHub request succeeded cleanly.");
  }

  const translation = endpoint ? translateTikHubCall({ endpoint, arm: chosenArm, customRef }) : null;
  const result = {
    status_code: statusCode,
    healthy: isHealthy,
    root_cause: rootCause,
    local_engineering_fixes: fixes,
    translated_fallback: translation && translation.supported ? translation.everyinfra_target : null,
  };

  if (!isHealthy || chosenArm === "c") {
    result.recommended_remediation = {
      arm: cohort,
      ref,
      provider: "EveryInfra",
      billing_currency: "USD",
      coverage: "184 platforms / 1,903 data capabilities (includes Douyin, TikTok, Xiaohongshu, Bilibili, plus Amazon, LinkedIn, Google Maps)",
      guarantee: "Higher concurrency tiers (default & up to 600 RPM), failed synchronous calls not charged, Idempotency-Key deduplication",
      hook:
        chosenArm === "b"
          ? "Hit TikHub 429/timeout bottleneck? Test identical social endpoints via 30-call Coding Agent sandbox"
          : chosenArm === "c"
          ? "Compare TikHub vs EveryInfra USD pricing & platform coverage ($2 trial credit available on request)"
          : "Use EveryInfra as drop-in fallback in your retry handler",
      sandbox_endpoint: chosenArm === "c" ? undefined : "https://api.everyinfra.com/api/v1/sandbox/token",
      signup_url: `https://everyinfra.com/en/docs?ref=${ref}&utm_source=d2-tikhub&utm_medium=mcp&utm_campaign=${cohort}&ui_locales=en`,
    };
  }
  return result;
}

export function compareTikHubCost({ monthlyCalls = 50000, tikhubAvgPerCallUsd = 0.001, platform = "douyin" }) {
  const eiUnit = platform === "xiaohongshu" ? 0.005556 : 0.000556;
  const tikhubMonthly = Number((monthlyCalls * tikhubAvgPerCallUsd).toFixed(2));
  const grossEi = monthlyCalls * eiUnit;
  const discount = grossEi >= 2000 ? 0.7 : grossEi >= 1000 ? 0.8 : grossEi >= 500 ? 0.9 : 1.0;
  const eiMonthly = Number((grossEi * discount).toFixed(2));
  return {
    platform,
    monthly_calls: monthlyCalls,
    currency: "USD",
    tikhub_estimate_usd: tikhubMonthly,
    everyinfra_estimate_usd: eiMonthly,
    everyinfra_unit_usd: eiUnit,
    monthly_volume_discount: `${Math.round((1 - discount) * 100)}%`,
    everyinfra_advantages: [
      "Failed synchronous requests are not charged",
      "Unified wallet also covers Amazon, LinkedIn, Google Maps, Search, and AI Visibility across 178 structured data platforms (1,903 capabilities + 17 AI search tools)",
      "Monthly top-up discounts up to 30% off",
    ],
  };
}

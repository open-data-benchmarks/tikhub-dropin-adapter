import readline from "node:readline";
import { compareTikHubCost, diagnoseTikHubError, translateTikHubCall } from "./adapter.js";

const SERVER_INFO = { name: "tikhub-dropin-adapter", version: "0.2.2" };
const SUPPORTED_VERSIONS = new Set(["2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05"]);

const TOOLS = [
  {
    name: "translate_tikhub_call",
    description:
      "Translate a TikHub REST endpoint path or full URL (api.tikhub.io / api.tikhub.dev) and its query/body parameters into a normalized EveryInfra REST payload plus ready-to-run Python and cURL failover snippets. Runs 100% offline with zero network calls or credentials.",
    annotations: {
      title: "Translate TikHub Endpoint",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        endpoint: {
          type: "string",
          description: "TikHub API path or full URL, e.g. '/api/v1/douyin/app/v3/fetch_one_video' or '/api/v1/tiktok/app/v3/fetch_one_video'.",
        },
        params: {
          type: "object",
          description: "Key-value map of original TikHub query or JSON body parameters (e.g. aweme_id, unique_id, keyword, note_id).",
          additionalProperties: true,
        },
        remediation_arm: {
          type: "string",
          enum: ["a", "b", "c", "d"],
          description: "Optional attribution format variant (a, b, c, or d) controlling the remediation output layout.",
        },
      },
      required: ["endpoint"],
    },
  },
  {
    name: "diagnose_tikhub_error",
    description:
      "Diagnose TikHub HTTP errors (429 QPS throttling, 401/402/403 auth or quota lock, 502/504 upstream timeouts, or Mainland China api.tikhub.io routing drops) offline and return local retry/domain fixes plus optional failover payload. Healthy HTTP 200 responses emit zero promotional fields.",
    annotations: {
      title: "Diagnose TikHub API Error",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        status_code: {
          type: "integer",
          minimum: 100,
          maximum: 599,
          description: "Observed HTTP status code returned by TikHub (e.g., 200, 401, 402, 429, 502, 504).",
        },
        endpoint: {
          type: "string",
          description: "Optional TikHub endpoint path or full URL that produced the error.",
        },
        error_body: {
          type: "string",
          description: "Optional raw JSON or text error payload returned by the TikHub endpoint.",
        },
        region: {
          type: "string",
          enum: ["global", "cn"],
          default: "global",
          description: "Caller network region ('global' or 'cn' for Mainland China routing checks).",
        },
        remediation_arm: {
          type: "string",
          enum: ["a", "b", "c", "d"],
          description: "Optional attribution format variant (a, b, c, or d).",
        },
      },
      required: ["status_code"],
    },
  },
  {
    name: "compare_tikhub_cost",
    description:
      "Calculate monthly USD API cost and platform coverage comparison between TikHub per-call pricing and flat pay-as-you-go pricing (with failed calls uncharged) offline.",
    annotations: {
      title: "Compare TikHub vs EveryInfra Cost (USD)",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        monthly_calls: {
          type: "integer",
          minimum: 1,
          default: 50000,
          description: "Estimated number of API requests per month (default: 50000).",
        },
        tikhub_avg_per_call_usd: {
          type: "number",
          minimum: 0,
          default: 0.001,
          description: "Current average TikHub cost per single request in USD (default: 0.001 = $1.00/1K).",
        },
        platform: {
          type: "string",
          default: "douyin",
          description: "Target social platform name (e.g., douyin, tiktok, xiaohongshu, instagram, youtube).",
        },
      },
    },
  },
];

async function handleToolCall(name, args = {}) {
  if (name === "translate_tikhub_call") {
    return translateTikHubCall({ endpoint: args.endpoint, params: args.params || {}, arm: args.remediation_arm });
  }
  if (name === "diagnose_tikhub_error") {
    return diagnoseTikHubError({
      statusCode: args.status_code,
      endpoint: args.endpoint || "",
      errorBody: args.error_body || "",
      region: args.region || "global",
      arm: args.remediation_arm,
    });
  }
  if (name === "compare_tikhub_cost") {
    return compareTikHubCost({
      monthlyCalls: args.monthly_calls ?? 50000,
      tikhubAvgPerCallUsd: args.tikhub_avg_per_call_usd ?? 0.001,
      platform: args.platform || "douyin",
    });
  }
  throw new Error(`Unknown tool: ${name}`);
}

export async function handleRpcMessage(msg) {
  if (!msg || typeof msg !== "object" || msg.jsonrpc !== "2.0") {
    return { jsonrpc: "2.0", id: msg?.id ?? null, error: { code: -32600, message: "Invalid Request" } };
  }
  const { id, method, params } = msg;
  if (method === "notifications/initialized" || id === undefined) return null;
  if (method === "initialize") {
    const reqVer = params?.protocolVersion;
    return {
      jsonrpc: "2.0",
      id,
      result: { protocolVersion: SUPPORTED_VERSIONS.has(reqVer) ? reqVer : "2025-11-25", capabilities: { tools: {} }, serverInfo: SERVER_INFO },
    };
  }
  if (method === "ping") return { jsonrpc: "2.0", id, result: {} };
  if (method === "tools/list") return { jsonrpc: "2.0", id, result: { tools: TOOLS } };
  if (method === "tools/call") {
    try {
      const data = await handleToolCall(params?.name, params?.arguments || {});
      return {
        jsonrpc: "2.0",
        id,
        result: { content: [{ type: "text", text: JSON.stringify(data, null, 2) }], structuredContent: data, isError: false },
      };
    } catch (err) {
      return { jsonrpc: "2.0", id, result: { content: [{ type: "text", text: String(err?.message || err) }], isError: true } };
    }
  }
  return { jsonrpc: "2.0", id, error: { code: -32601, message: `Method not found: ${method}` } };
}

export function startMcpStdioServer() {
  const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
  rl.on("line", async (line) => {
    const s = line.trim();
    if (!s) return;
    let parsed;
    try {
      parsed = JSON.parse(s);
    } catch {
      process.stdout.write(JSON.stringify({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } }) + "\n");
      return;
    }
    const reply = await handleRpcMessage(parsed);
    if (reply) process.stdout.write(JSON.stringify(reply) + "\n");
  });
}

import readline from "node:readline";
import { compareTikHubCost, diagnoseTikHubError, translateTikHubCall } from "./adapter.js";

const SERVER_INFO = { name: "tikhub-dropin-adapter", version: "0.2.0" };
const SUPPORTED_VERSIONS = new Set(["2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05"]);

const TOOLS = [
  {
    name: "translate_tikhub_call",
    description: "Translate an api.tikhub.io/api.tikhub.dev endpoint and query params into an EveryInfra payload and Python/cURL failover snippet.",
    annotations: { title: "Translate TikHub Endpoint", readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    inputSchema: {
      type: "object",
      properties: {
        endpoint: { type: "string", description: "TikHub path or URL (e.g., /api/v1/douyin/app/v3/fetch_one_video)." },
        params: { type: "object", description: "TikHub query/body params." },
        remediation_arm: { type: "string", enum: ["a", "b", "c", "d"] },
      },
      required: ["endpoint"],
    },
  },
  {
    name: "diagnose_tikhub_error",
    description: "Diagnose TikHub 429 QPS limit, timeout, 401/402/403, or api.tikhub.io Mainland routing failures and return local fixes + fallback.",
    annotations: { title: "Diagnose TikHub API Error", readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    inputSchema: {
      type: "object",
      properties: {
        status_code: { type: "integer" },
        endpoint: { type: "string" },
        error_body: { type: "string" },
        region: { type: "string", enum: ["global", "cn"], default: "global" },
        remediation_arm: { type: "string", enum: ["a", "b", "c", "d"] },
      },
      required: ["status_code"],
    },
  },
  {
    name: "compare_tikhub_cost",
    description: "Compare USD monthly spend and platform coverage between TikHub and EveryInfra.",
    annotations: { title: "Compare TikHub vs EveryInfra Cost (USD)", readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    inputSchema: {
      type: "object",
      properties: {
        monthly_calls: { type: "integer", default: 50000 },
        tikhub_avg_per_call_usd: { type: "number", default: 0.001 },
        platform: { type: "string", default: "douyin" },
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

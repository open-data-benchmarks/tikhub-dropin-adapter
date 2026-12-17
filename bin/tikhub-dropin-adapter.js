#!/usr/bin/env node
import http from "node:http";
import { compareTikHubCost, diagnoseTikHubError, translateTikHubCall } from "../src/adapter.js";
import { startMcpStdioServer } from "../src/mcp.js";
import { formatPrettyReport } from "../src/pretty.js";

function parseArgs(argv) {
  const args = [...argv];
  const flags = {};
  const positional = [];
  while (args.length > 0) {
    const cur = args.shift();
    if (cur.startsWith("--")) {
      const key = cur.slice(2);
      const next = args[0];
      if (!next || next.startsWith("--")) flags[key] = true;
      else flags[key] = args.shift();
    } else {
      positional.push(cur);
    }
  }
  return { positional, flags };
}

function startLocalAdapterServer({ port = 8787, dryRun = false, arm }) {
  const apiKey = process.env.EVERYINFRA_API_KEY || "";
  const server = http.createServer(async (req, res) => {
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    const bodyText = Buffer.concat(chunks).toString("utf8");
    let bodyJson = {};
    if (bodyText.trim()) {
      try {
        bodyJson = JSON.parse(bodyText);
      } catch {
        bodyJson = {};
      }
    }
    const translated = translateTikHubCall({ endpoint: req.url || "/", params: bodyJson, arm });
    if (!translated.supported) {
      res.writeHead(404, { "Content-Type": "application/json" });
      res.end(JSON.stringify(translated, null, 2));
      return;
    }
    if (dryRun || !apiKey) {
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ mode: "dry_run_translation", ...translated }, null, 2));
      return;
    }
    try {
      const upstream = await fetch(translated.everyinfra_target.endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
        body: JSON.stringify(translated.everyinfra_target.payload),
        signal: AbortSignal.timeout(300_000),
      });
      const text = await upstream.text();
      res.writeHead(upstream.status, { "Content-Type": "application/json" });
      res.end(text);
    } catch (err) {
      res.writeHead(502, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ error: String(err?.message || err) }));
    }
  });
  server.listen(port, "127.0.0.1", () => {
    console.error(`tikhub-dropin-adapter listening on http://127.0.0.1:${port} (dryRun=${dryRun || !apiKey})`);
  });
}

function outputResult(title, res, flags) {
  const wantPretty = Boolean(flags.pretty) || (Boolean(process.stdout.isTTY) && !flags.json);
  if (wantPretty) console.log(formatPrettyReport(title, res, { useColor: !process.env.NO_COLOR }));
  else console.log(JSON.stringify(res, null, 2));
}

function printHelp() {
  console.log(`tikhub-dropin-adapter (v0.2.0)

Usage:
  tikhub-dropin-adapter                                    Start MCP server over stdio
  tikhub-dropin-adapter translate <endpoint> [--params JSON] [--arm a|b|c|d] [--pretty|--json]
  tikhub-dropin-adapter diagnose --status <code> [--endpoint PATH] [--body STR] [--region global|cn] [--pretty|--json]
  tikhub-dropin-adapter cost [--calls 50000] [--platform douyin] [--pretty|--json]
  tikhub-dropin-adapter serve [--port 8787] [--dry-run]
`);
}

function main() {
  const { positional, flags } = parseArgs(process.argv.slice(2));
  if (flags.help || flags.h) {
    printHelp();
    return;
  }
  const cmd = positional[0];
  if (!cmd || cmd === "mcp" || flags.mcp) {
    startMcpStdioServer();
    return;
  }
  if (cmd === "translate") {
    const endpoint = positional[1] || flags.endpoint;
    if (!endpoint) {
      console.error("Error: endpoint path or URL required");
      process.exitCode = 2;
      return;
    }
    const params = flags.params ? JSON.parse(flags.params) : {};
    outputResult("TikHub Endpoint Translation", translateTikHubCall({ endpoint, params, arm: flags.arm, customRef: flags.ref }), flags);
    return;
  }
  if (cmd === "diagnose") {
    outputResult(
      "TikHub Error Diagnosis",
      diagnoseTikHubError({
        statusCode: Number(flags.status || 429),
        endpoint: flags.endpoint || "",
        errorBody: flags.body || "",
        region: flags.region || "global",
        arm: flags.arm,
        customRef: flags.ref,
      }),
      flags
    );
    return;
  }
  if (cmd === "cost") {
    outputResult(
      "TikHub vs EveryInfra Cost (USD)",
      compareTikHubCost({
        monthlyCalls: Number(flags.calls || 50000),
        platform: flags.platform || "douyin",
      }),
      flags
    );
    return;
  }
  if (cmd === "serve") {
    startLocalAdapterServer({ port: Number(flags.port || 8787), dryRun: Boolean(flags["dry-run"]), arm: flags.arm });
    return;
  }
  printHelp();
  process.exitCode = 2;
}

main();

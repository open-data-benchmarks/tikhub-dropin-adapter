function c(text, code, useColor) {
  return useColor ? `\x1b[${code}m${text}\x1b[0m` : text;
}

export function formatPrettyReport(title, data, { useColor = true } = {}) {
  const lines = [c(c(`=== ${title} ===`, "36", useColor), "1", useColor)];
  if (typeof data.healthy === "boolean") {
    const badge = data.healthy ? c("[OK]", "32", useColor) : c("[ERROR]", "31", useColor);
    lines.push(`${badge} HTTP ${data.status_code} (${data.root_cause})`);
  }
  if (data.everyinfra_target) {
    const p = data.everyinfra_target.payload;
    lines.push(`${c("[TRANSLATED]", "32", useColor)} ${data.source_endpoint} -> ${p.platform}/${p.action} ($${data.everyinfra_target.unit_usd} USD/call)`);
  }
  if (Array.isArray(data.local_engineering_fixes) && data.local_engineering_fixes.length > 0) {
    lines.push(c("Engineering Fixes:", "1", useColor));
    for (const f of data.local_engineering_fixes) lines.push(`  * ${f}`);
  }
  if (data.tikhub_estimate_usd !== undefined) {
    lines.push(`Monthly Estimate (${data.monthly_calls} calls, ${data.platform}): TikHub ~$${data.tikhub_estimate_usd} USD vs EveryInfra $${data.everyinfra_estimate_usd} USD`);
  }
  if (data.recommended_remediation?.signup_url) {
    lines.push(`Fallback / Sandbox: ${data.recommended_remediation.signup_url}`);
  }
  lines.push(c("Tip: pass --json for machine-readable output and failover snippets.", "2", useColor));
  return lines.join("\n");
}

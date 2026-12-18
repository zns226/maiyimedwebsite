import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export interface ServerAuditRules {
  run_on_start: boolean;
  interval_ms: number;
  pass_score: number;
  product_path: string;
  banned_terms: string[];
}

const rulesPath = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../rules/server-audit.json");

export function auditRulesPath(): string {
  return rulesPath;
}

export function loadAuditRules(): ServerAuditRules {
  const raw = JSON.parse(readFileSync(rulesPath, "utf8")) as ServerAuditRules;
  if (!Array.isArray(raw.banned_terms) || raw.banned_terms.length === 0) {
    throw new Error("rules/server-audit.json 缺少 banned_terms");
  }
  if (!Number.isFinite(raw.pass_score) || !Number.isFinite(raw.interval_ms)) {
    throw new Error("rules/server-audit.json 的 pass_score 或 interval_ms 无效");
  }
  return raw;
}

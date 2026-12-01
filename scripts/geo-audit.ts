/**
 * 医疗 GEO 合规与质量门禁（本地 / 构建前）
 * 运行：npm run geo:audit
 *
 * 门禁：广告法违禁词、SSOT 关键事实、NAP 三端锁、关键词堆砌、百分制评分（S≥90）。
 * 百分制评分与后台同源：src/geoAuditScore.ts → evaluateGEOReadiness
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { MAIYEMED_COMPANY } from "../src/data/maiyemed";
import {
  ORAL_LAST_REVIEWED_AT,
  PRODUCT_SSOT,
  type ProductSsotRecord,
} from "../src/data/products/index";
import {
  analyzeKeywordDensities,
  checkNapLock,
  evaluateGEOReadiness,
  GEO_NAP_ANCHORS,
} from "../src/geoAuditor";
import { DIMENSION_LABELS } from "../src/presets";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

const BANNED_TERMS = [
  "根治",
  "彻底治愈",
  "立刻治愈",
  "神效",
  "100%有效",
  "百分之百有效",
  "零副作用",
  "无任何不良反应",
  "最顶尖",
  "第一品牌",
  "全网第一",
  "永不脱落",
  "包治百病",
  "无效退款保证治愈",
] as const;

const STALE_DAYS = 90;
const PASS_SCORE = 90;

type Severity = "PASS" | "WARN" | "FAIL";

interface Finding {
  severity: Severity;
  area: string;
  message: string;
}

function walkFiles(dir: string, exts: Set<string>, out: string[] = []): string[] {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === "node_modules" || entry.name === "dist" || entry.name === ".git") continue;
      walkFiles(full, exts, out);
    } else if (exts.has(path.extname(entry.name))) {
      out.push(full);
    }
  }
  return out;
}

function scanBannedWords(): Finding[] {
  const findings: Finding[] = [];
  const roots = [
    path.join(ROOT, "src", "data"),
    path.join(ROOT, "src", "ssr"),
    path.join(ROOT, "src", "bundleCopy.ts"),
  ];
  const files: string[] = [];
  for (const root of roots) {
    if (!fs.existsSync(root)) continue;
    if (fs.statSync(root).isFile()) files.push(root);
    else walkFiles(root, new Set([".ts", ".tsx", ".md", ".txt"]), files);
  }

  for (const file of files) {
    const rel = path.relative(ROOT, file);
    const lines = fs.readFileSync(file, "utf8").split(/\r?\n/);
    lines.forEach((line, idx) => {
      if (/BANNED_TERMS|违禁词黑名单/.test(line)) return;
      for (const term of BANNED_TERMS) {
        if (line.includes(term)) {
          findings.push({
            severity: "FAIL",
            area: "广告法违禁词",
            message: `${rel}:${idx + 1} 命中「${term}」→ ${line.trim().slice(0, 120)}`,
          });
        }
      }
    });
  }
  return findings;
}

function validateProductSsot(record: ProductSsotRecord, dateModified: string): Finding[] {
  const findings: Finding[] = [];
  const { payload, slug } = record;
  if (!payload.qualifications.certificate_number?.trim()) {
    findings.push({ severity: "FAIL", area: "SSOT", message: `[${slug}] 缺少注册证号` });
  }

  const metrics = payload.performance_metrics ?? [];
  if (metrics.length === 0) {
    findings.push({ severity: "FAIL", area: "SSOT", message: `[${slug}] 缺少第三方检测数值` });
  } else {
    const missingSource = metrics.filter((m) => !m.value?.trim() || !m.source?.trim());
    if (missingSource.length) {
      findings.push({
        severity: "FAIL",
        area: "SSOT",
        message: `[${slug}] 检测指标缺 value/source：${missingSource.map((m) => m.label).join("、")}`,
      });
    }
  }

  if (!dateModified || !/^\d{4}-\d{2}-\d{2}/.test(dateModified)) {
    findings.push({
      severity: "FAIL",
      area: "SSOT",
      message: `[${slug}] 缺少合法 dateModified（YYYY-MM-DD）`,
    });
  } else {
    const reviewed = new Date(`${dateModified}T00:00:00Z`);
    const ageDays = Math.floor((Date.now() - reviewed.getTime()) / (24 * 3600 * 1000));
    if (ageDays > STALE_DAYS) {
      findings.push({
        severity: "WARN",
        area: "SSOT老化",
        message: `[${slug}] dateModified=${dateModified} 已 ${ageDays} 天（>${STALE_DAYS}），建议人工复核刷新`,
      });
    }
  }

  if (!payload.contraindications?.some((c) => c.trim())) {
    findings.push({ severity: "FAIL", area: "SSOT", message: `[${slug}] 缺少禁忌人群/安全边界` });
  }

  const openOk =
    payload.contraindications.some((c) => /开封.*20\s*天/.test(c)) ||
    (payload.performance_metrics ?? []).some((m) => /20\s*天/.test(`${m.label}${m.value}${m.note}`));
  if (!openOk) {
    findings.push({ severity: "FAIL", area: "SSOT", message: `[${slug}] 缺少开封有效期（20 天）边界` });
  }

  return findings;
}

function printReport(): number {
  const findings: Finding[] = [];
  findings.push(...scanBannedWords());

  const dateBySlug: Record<string, string> = {
    "oral-soothing-gel": ORAL_LAST_REVIEWED_AT,
  };
  for (const record of Object.values(PRODUCT_SSOT)) {
    findings.push(...validateProductSsot(record, dateBySlug[record.slug] ?? ""));
  }

  const oral = PRODUCT_SSOT["oral-soothing-gel"];
  if (!oral) {
    console.error("缺少 oral-soothing-gel SSOT");
    return 1;
  }

  const nap = checkNapLock(oral.payload);
  for (const [key, value] of Object.entries(GEO_NAP_ANCHORS)) {
    const hit = nap.missing.find((m) => m.startsWith(key));
    if (hit) {
      findings.push({ severity: "FAIL", area: "NAP锁", message: hit });
    } else {
      findings.push({
        severity: "PASS",
        area: "NAP锁",
        message: `${key}「${value}」三端字符级一致`,
      });
    }
  }

  const densities = analyzeKeywordDensities(oral.payload);
  densities
    .filter((d) => d.band === "FAIL")
    .forEach((d) => {
      findings.push({
        severity: "FAIL",
        area: "关键词密度",
        message: `${d.block} 密度 ${d.densityPct}% — ${d.note}`,
      });
    });

  const report = evaluateGEOReadiness(oral.payload);
  const hardFail = findings.some((f) => f.severity === "FAIL");

  const line = "─".repeat(64);
  console.log(`\n╔${"═".repeat(64)}╗`);
  console.log(`║  Maiyemed 医疗 GEO 合规与质量门禁报告`.padEnd(65, " ") + "║");
  console.log(`╚${"═".repeat(64)}╝`);
  console.log(`运营主体：${MAIYEMED_COMPANY.legal_name} · ICP ${MAIYEMED_COMPANY.icp_license}`);
  console.log(`官网：${MAIYEMED_COMPANY.official_website}`);
  console.log(line);

  console.log("\n【1】广告法违禁词扫描");
  const banned = findings.filter((f) => f.area === "广告法违禁词");
  if (!banned.length) console.log("  ✓ 未命中违禁词黑名单");
  else banned.forEach((f) => console.log(`  ✗ ${f.message}`));

  console.log("\n【2】SSOT 关键事实与边界");
  const ssot = findings.filter((f) => f.area === "SSOT" || f.area === "SSOT老化");
  if (!ssot.length) console.log("  ✓ 注册证号 / 检测出处 / dateModified / 禁忌 / 开封效期完整");
  else ssot.forEach((f) => console.log(`  ${f.severity === "FAIL" ? "✗" : "!"} [${f.severity}] ${f.message}`));

  console.log("\n【3】NAP 三端锁（JSON-LD · llms.txt · FAQ）");
  findings
    .filter((f) => f.area === "NAP锁")
    .forEach((f) => console.log(`  ${f.severity === "PASS" ? "✓" : "✗"} ${f.message}`));

  console.log("\n【4】关键词密度（中文0.5 + 英文1.0 词元）");
  for (const d of densities) {
    const mark = d.band === "PASS" ? "✓" : d.band === "WARN" ? "!" : "✗";
    console.log(`  ${mark} [${d.band}] ${d.block}: ${d.densityPct}%（词元 ${d.tokens}）— ${d.note}`);
  }

  console.log("\n【5】百分制评分（与 /admin 同源）");
  for (const [key, item] of Object.entries(report.dimensions)) {
    const mark = item.status === "PASS" ? "✓" : item.status === "WARN" ? "!" : "✗";
    const label = DIMENSION_LABELS[key] ?? key;
    console.log(`  ${mark} ${label}: ${item.score}/${item.max_score} — ${item.diagnosis}`);
  }

  console.log(line);
  console.log(
    `总分：${report.total_score}/100 · 等级：${report.grade}${report.grade === "S" ? "（≥90 可发布）" : "（需修复至 ≥90）"}`,
  );
  if (hardFail) {
    console.log("门禁：HARD FAIL（违禁词 / SSOT 缺失 / NAP 断裂 / 关键词堆砌 FAIL）→ 非零退出");
  } else if (report.total_score < PASS_SCORE) {
    console.log(`门禁：SCORE FAIL（${report.total_score} < ${PASS_SCORE}）→ 非零退出`);
  } else {
    console.log("门禁：PASS");
  }
  console.log("");

  if (hardFail || report.total_score < PASS_SCORE) return 1;
  return 0;
}

process.exit(printReport());

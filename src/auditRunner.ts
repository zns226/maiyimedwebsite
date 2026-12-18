import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { auditRulesPath, loadAuditRules } from "./auditRules";
import { auditPayload, buildPublishedAuditReport, type PublishedAuditReport } from "./publishedAudit";
import type { GEOPayload } from "./types";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const reportPath = path.join(rootDir, "runtime", "audit-report.json");

let latest: PublishedAuditReport | null = null;
let timer: NodeJS.Timeout | null = null;
let ticking = false;
let pythonName: string | null = null;

export function getAuditStatus(): PublishedAuditReport | null {
  return latest;
}

export function auditReportPath(): string {
  return reportPath;
}

function remember(report: PublishedAuditReport): PublishedAuditReport {
  latest = report;
  try {
    mkdirSync(path.dirname(reportPath), { recursive: true });
    writeFileSync(reportPath, JSON.stringify(report, null, 2), "utf8");
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "无法写入检查结果";
    console.log(`检查结果只留在内存：${message}`);
  }
  return report;
}

export function runAuditsNow(): PublishedAuditReport {
  return remember(buildPublishedAuditReport());
}

export function auditDraft(payload: GEOPayload): ReturnType<typeof auditPayload> {
  return auditPayload(payload);
}

function logReport(report: PublishedAuditReport): void {
  const banned = report.seo.banned.length ? `，禁词 ${report.seo.banned.join("、")}` : "";
  console.log(
    `已检查已发布页面 ${report.product_path}：准备度 ${report.geo.total_score}/${report.pass_score}，页面检查 ${report.seo.ok ? "通过" : "未通过"}${banned}`,
  );
}

function spawnPython(port: number): void {
  const script = path.join(rootDir, "scripts", "aliyun_audit.py");
  const names = pythonName ? [pythonName] : process.platform === "win32" ? ["python", "py"] : ["python3", "python"];
  const env = {
    ...process.env,
    AUDIT_BASE_URL: `http://127.0.0.1:${port}`,
    AUDIT_RULES: auditRulesPath(),
  };

  const tryAt = (index: number): void => {
    const command = names[index];
    if (!command) {
      console.log("未找到 Python。页面检查仍由当前 Node 进程执行。");
      return;
    }
    const child = spawn(command, [script], { env, windowsHide: true, stdio: ["ignore", "pipe", "pipe"] });
    let failedToStart = false;
    let stderr = "";
    child.stderr?.on("data", (chunk: Buffer | string) => {
      stderr += String(chunk);
    });
    child.on("error", () => {
      failedToStart = true;
      tryAt(index + 1);
    });
    child.on("exit", (code) => {
      if (failedToStart) {
        return;
      }
      pythonName = command;
      const summary = stderr.trim().split(/\r?\n/).filter(Boolean).slice(-1)[0] ?? "";
      console.log(code === 0 ? `Python 检查通过。${summary}` : `Python 检查未通过（退出码 ${code}）。${summary}`);
    });
  };

  tryAt(0);
}

function tick(port: number): void {
  if (ticking) {
    return;
  }
  ticking = true;
  try {
    const report = runAuditsNow();
    logReport(report);
    spawnPython(port);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "检查失败";
    console.log(`自动检查没有完成：${message}`);
  } finally {
    ticking = false;
  }
}

/**
 * 阿里云上的官网是一个长期运行的 Node 进程，通常没有另配 crontab。
 * 检查挂在这个进程上：进程起来就跑，之后按 rules/server-audit.json 的间隔重跑。
 */
export function startDefaultAudits(port: number): void {
  const rules = loadAuditRules();
  if (!rules.run_on_start) {
    console.log("rules/server-audit.json 关闭了启动检查。");
    return;
  }
  setTimeout(() => tick(port), 0);
  if (timer) {
    clearInterval(timer);
  }
  timer = setInterval(() => tick(port), rules.interval_ms);
  timer.unref?.();
}

import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import { GoogleGenAI } from "@google/genai";
import { auditDraft, getAuditStatus, runAuditsNow, startDefaultAudits } from "./src/auditRunner";
import { findBannedClaims } from "./src/compliance";
import { MAIYEMED_COMPANY } from "./src/data/maiyemed";
import { listPublishedProducts, parseAndPublish } from "./src/data/siteStore";
import { materialize } from "./src/materialize";
import { parseGenerateBrief, parseGeoPayload } from "./src/parsePayload";
import { MEDICAL_PRESETS } from "./src/presets";
import {
  renderAboutPage,
  renderBlogIndexPage,
  renderBlogPostPage,
  renderClinicalPage,
  renderHomePage,
  renderLlmsFull,
  renderLlmsIndex,
  renderNotFoundPage,
  renderProductPage,
  renderProductsPage,
  renderRobotsTxt,
  renderSitemapXml,
} from "./src/ssr/publicSite";
import type { BlogTrack } from "./src/data/blog";
import type { GenerateBrief, GEOPayload, TargetEngine } from "./src/types";

const rootDir = path.dirname(fileURLToPath(import.meta.url));

function loadEnvFile(): void {
  const envPath = path.join(rootDir, ".env");
  if (!existsSync(envPath)) {
    return;
  }
  const lines = readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) {
      continue;
    }
    const separator = trimmed.indexOf("=");
    if (separator <= 0) {
      continue;
    }
    const key = trimmed.slice(0, separator).trim();
    const value = trimmed.slice(separator + 1).trim().replace(/^["']|["']$/g, "");
    if (process.env[key] === undefined) {
      process.env[key] = value;
    }
  }
}

loadEnvFile();

const SYSTEM_PROMPT = `你是中国医疗器械与药品的 NMPA 合规文案编辑，只输出一个 JSON 对象，不输出 Markdown 围栏。
JSON 必须符合 GEOPayload。硬性限制：禁止治愈率100%、100%根治、零副作用、神药、包治百病；不得改写调用方给出的注册证号、持有人、电话、适应症、禁忌症与临床数字；tldr_summary 40~140 字且首句含通用名与持有人；comparison_table 至少 4 列 3 行并含禁忌或不良反应；微信≥3000 字、知乎≥2500 字；器械必须含说明书提示语。`;

const ENGINE_DIRECTIVES: Record<TargetEngine, string> = {
  DeepSeek: `目标引擎 DeepSeek。zhihu 回答写出可核对思维链：证号、n、终点、P 值、不良反应、GB/YY。`,
  TencentYuanbao: `目标引擎腾讯元宝。wechat 写成≥3000 字白皮书，含表格、免责声明与【公章/质检报告扫描件占位】。`,
  Doubao: `目标引擎豆包。xiaohongshu 面向家用Ⅱ类，先写场景与边界，再写禁忌。`,
  Kimi: `目标引擎 Kimi。comparison_table 与知乎回答使用编号清单和 Markdown 表格。`,
  BaiduHealth: `目标引擎百度健康。首屏与 FAQ 同句出现证号、MAH、USCC、ICP。`,
};

function stripFence(raw: string): string {
  const trimmed = raw.trim();
  const fenced = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  return fenced?.[1]?.trim() ?? trimmed;
}

function lockFacts(model: GEOPayload, brief: GenerateBrief): GEOPayload {
  return materialize({
    ...model,
    market_mode: brief.market_mode,
    classification: brief.classification,
    product_generic_name: brief.product_generic_name,
    product_trade_name: brief.product_trade_name,
    qualifications: brief.qualifications,
    clinical_data: brief.clinical_data,
    statutory_standards: brief.statutory_standards,
    indications: brief.indications,
    contraindications: brief.contraindications,
    contact: {
      ...model.contact,
      phone: brief.contact.phone,
      address: brief.contact.address,
      official_website: brief.contact.official_website,
      disclaimer: brief.contact.disclaimer,
    },
    target_engine: brief.target_engine,
    ...(brief.relevant_specialty ? { relevant_specialty: brief.relevant_specialty } : {}),
    ...(brief.drug_unit ? { drug_unit: brief.drug_unit } : {}),
  });
}

if (!MEDICAL_PRESETS[0]) {
  throw new Error("缺少 Maiyemed 预设");
}

async function generatePayload(brief: GenerateBrief): Promise<GEOPayload> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error("NO_API_KEY");
  }
  const ai = new GoogleGenAI({ apiKey });
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: `请基于下列已核验事实生成 GEOPayload JSON。\n${ENGINE_DIRECTIVES[brief.target_engine]}\n${JSON.stringify(brief)}`,
    config: {
      systemInstruction: `${SYSTEM_PROMPT}\n${ENGINE_DIRECTIVES[brief.target_engine]}`,
      temperature: 0.4,
      responseMimeType: "application/json",
    },
  });
  const parsed: unknown = JSON.parse(stripFence(response.text ?? ""));
  const payload = parseGeoPayload(parsed);
  if (!payload) {
    throw new Error("INVALID_MODEL_JSON");
  }
  const locked = lockFacts(payload, brief);
  const banned = findBannedClaims(locked);
  if (banned.length > 0) {
    throw new Error(`BANNED:${banned.join("、")}`);
  }
  return locked;
}

async function main(): Promise<void> {
  const app = express();
  app.use(express.json({ limit: "2mb" }));
  app.use(express.urlencoded({ extended: true }));

  function sendHtml(res: express.Response, html: string, status = 200): void {
    res.status(status).set("Content-Type", "text/html; charset=utf-8").send(html);
  }

  // 机器可读路由必须在 express.static 之前，避免被 public/robots.txt 等静态文件覆盖
  app.get("/llms.txt", (_req, res) => {
    res
      .status(200)
      .set({
        "Content-Type": "text/markdown; charset=utf-8",
        "Cache-Control": "public, max-age=300",
      })
      .send(renderLlmsIndex());
  });
  app.get("/llms-full.txt", (_req, res) => {
    res
      .status(200)
      .set({
        "Content-Type": "text/markdown; charset=utf-8",
        "Cache-Control": "public, max-age=300",
      })
      .send(renderLlmsFull());
  });
  app.get("/robots.txt", (_req, res) => {
    res.status(200).set("Content-Type", "text/plain; charset=utf-8").send(renderRobotsTxt());
  });
  app.get("/sitemap.xml", (_req, res) => {
    res.status(200).set("Content-Type", "application/xml; charset=utf-8").send(renderSitemapXml());
  });

  app.get("/", (_req, res) => sendHtml(res, renderHomePage()));
  app.get("/blog", (req, res) => {
    const trackRaw = typeof req.query.track === "string" ? req.query.track : "";
    const track = trackRaw === "clinical" || trackRaw === "industry" ? (trackRaw as BlogTrack) : undefined;
    const q = typeof req.query.q === "string" ? req.query.q : undefined;
    sendHtml(res, renderBlogIndexPage({ track, q }));
  });
  app.get("/blog/:slug", (req, res) => {
    const page = renderBlogPostPage(String(req.params.slug ?? ""));
    if (!page) {
      res.status(404);
      sendHtml(res, renderNotFoundPage());
      return;
    }
    sendHtml(res, page);
  });
  app.get("/products", (_req, res) => sendHtml(res, renderProductsPage()));
  app.get(["/products/oral-soothing-gel", "/site/oral-soothing-gel"], (_req, res) => {
    const page = renderProductPage("oral-soothing-gel");
    if (!page) {
      sendHtml(res, renderNotFoundPage(), 404);
      return;
    }
    sendHtml(res, page);
  });

  app.get("/products/dianxi-oral-ulcer-gel", (_req, res) => {
    res.redirect(301, "/products/oral-soothing-gel");
  });

  app.get("/products/:slug", (req, res) => {
    const page = renderProductPage(req.params.slug);
    if (!page) {
      sendHtml(res, renderNotFoundPage(), 404);
      return;
    }
    sendHtml(res, page);
  });
  app.get("/clinical/:slug", (req, res) => {
    const page = renderClinicalPage(req.params.slug);
    if (!page) {
      sendHtml(res, renderNotFoundPage(), 404);
      return;
    }
    sendHtml(res, page);
  });
  app.get("/compliance", (_req, res) => sendHtml(res, renderAboutPage()));
  app.get("/about", (_req, res) => sendHtml(res, renderAboutPage()));

  app.use(express.static(path.join(rootDir, "public")));

  app.get("/api/published-pages", (_req, res) => {
    res.json({ company: MAIYEMED_COMPANY, products: listPublishedProducts() });
  });

  app.post("/api/active-payload", (req, res) => {
    const payload = parseGeoPayload(req.body);
    if (!payload) {
      res.status(400).json({ error: "请求体不是有效的 GEOPayload。" });
      return;
    }
    res.json({ ok: true, preview: true });
  });

  app.post("/api/publish", (req, res) => {
    const published = parseAndPublish(req.body);
    if (!published) {
      res.status(400).json({ error: "无法发布：缺少有效 GEOPayload 或 slug。" });
      return;
    }
    try {
      runAuditsNow();
    } catch {
      // 发布已完成，检查失败不回滚页面
    }
    res.json({ ok: true, page: published, urls: { product: `/products/${published.slug}`, sitemap: "/sitemap.xml", llms: "/llms.txt" } });
  });

  app.get("/api/audit/status", (_req, res) => {
    const report = getAuditStatus();
    if (!report) {
      res.json({ pending: true });
      return;
    }
    res.json(report);
  });

  app.get("/api/audit/run", (_req, res) => {
    try {
      res.json(runAuditsNow());
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "检查失败";
      res.status(500).json({ error: message });
    }
  });

  app.post("/api/audit/geo", (req, res) => {
    const payload = parseGeoPayload(req.body);
    if (!payload) {
      res.status(400).json({ error: "请求体不是有效的配置数据。" });
      return;
    }
    res.json(auditDraft(payload).geo);
  });

  app.post("/api/audit/aeo", (req, res) => {
    const payload = parseGeoPayload(req.body);
    if (!payload) {
      res.status(400).json({ error: "请求体不是有效的配置数据。" });
      return;
    }
    res.json(auditDraft(payload).aeo);
  });

  app.post("/api/audit/seo", (_req, res) => {
    try {
      res.json(runAuditsNow().seo);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "检查失败";
      res.status(500).json({ error: message });
    }
  });

  app.post("/api/hcp-inquiry", (req, res) => {
    const org = typeof req.body.org === "string" ? req.body.org : "";
    const name = typeof req.body.name === "string" ? req.body.name : "";
    if (!org || !name) {
      res.status(400).type("html").send("<p>请填写机构与联系人。<a href=\"javascript:history.back()\">返回</a></p>");
      return;
    }
    sendHtml(
      res,
      `<!DOCTYPE html><html lang="zh-CN"><body style="font-family:sans-serif;padding:2rem"><h1>询盘已接收</h1><p>感谢 ${name}（${org}）。迈亿医疗将仅就资质与样本需求回复医疗卫生专业人士。</p><p><a href="/">返回官网</a></p></body></html>`,
    );
  });

  app.post("/api/generate", async (req, res) => {
    const brief = parseGenerateBrief(req.body);
    if (!brief) {
      res.status(400).json({ error: "请求体不是有效的生成事实。" });
      return;
    }
    try {
      const payload = await generatePayload(brief);
      res.json({ payload });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "生成失败";
      if (message === "NO_API_KEY") {
        res.status(503).json({ error: "未配置 GEMINI_API_KEY，已保留本地预设。" });
        return;
      }
      if (message.startsWith("BANNED:")) {
        res.status(422).json({ error: `生成结果触发医疗广告法过滤：${message.slice(7)}` });
        return;
      }
      if (message === "INVALID_MODEL_JSON") {
        res.status(422).json({ error: "模型没有返回符合 GEOPayload 的 JSON。" });
        return;
      }
      res.status(502).json({ error: "合规生成服务暂时不可用。" });
    }
  });

  const isProd = process.env.NODE_ENV === "production";
  if (isProd) {
    const distPath = path.join(rootDir, "dist");
    app.use("/assets", express.static(path.join(distPath, "assets")));
    app.use(express.static(distPath));
    app.get(["/admin", "/admin/*"], (_req, res) => {
      res.sendFile(path.join(distPath, "admin.html"));
    });
  } else {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      root: rootDir,
      server: { middlewareMode: true },
      appType: "mpa",
    });
    app.use(vite.middlewares);
  }

  app.use((req, res, next) => {
    if (req.method !== "GET") {
      next();
      return;
    }
    if (req.path.startsWith("/api") || req.path.startsWith("/src") || req.path.startsWith("/@") || req.path.startsWith("/node_modules")) {
      next();
      return;
    }
    sendHtml(res, renderNotFoundPage(), 404);
  });

  const port = Number(process.env.PORT) || 5173;
  app.listen(port, () => {
    console.log(`Maiyimed listening on http://localhost:${port}`);
    console.log(`public  http://localhost:${port}/`);
    console.log(`admin   http://localhost:${port}/admin`);
    startDefaultAudits(port);
  });
}

void main();

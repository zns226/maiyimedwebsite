import { useEffect, useMemo, useState } from "react";
import { AEOPerformanceTab } from "../components/AEOPerformanceTab";
import { GEOAuditVisualizer } from "../components/GEOAuditVisualizer";
import { MedicalCustomizerPanel } from "../components/MedicalCustomizerPanel";
import { SyndicationManager } from "../components/SyndicationManager";
import { CURRICULUM_MODULES, DELIVERY_CHECKLIST, ENGINE_BRIEFS } from "../curriculumData";
import { evaluateGEOReadiness } from "../geoAuditor";
import { materialize } from "../materialize";
import { parseGeoPayload } from "../parsePayload";
import { ORAL_SHORTLIST_PROMPTS } from "../data/oralSoothingGel";
import { MEDICAL_PRESETS } from "../presets";
import type { GEOPayload, GenerateBrief, GeoAuditReport, MedicalClassification } from "../types";
import { generateMedicalSchemaJSONLD } from "../utils/schemaGenerator";

type TabId = "preview" | "syndication" | "audit" | "aeo" | "raw" | "curriculum";

const TABS: Array<{ id: TabId; label: string }> = [
  { id: "preview", label: "Live Preview" },
  { id: "audit", label: "GEO & SEO Audit" },
  { id: "aeo", label: "AEO Performance" },
  { id: "syndication", label: "Syndication & llms.txt" },
  { id: "raw", label: "Raw JSON & Prompts" },
  { id: "curriculum", label: "Curriculum & Cases" },
];

const CLASS_LABEL: Record<MedicalClassification, string> = {
  Class_I: "Ⅰ类医疗器械",
  Class_II: "Ⅱ类医疗器械",
  Class_III: "Ⅲ类医疗器械",
  Rx: "处方药 Rx",
  OTC: "非处方药 OTC",
  IVD: "体外诊断 IVD",
  CrossBorder: "跨境医疗产品",
};

interface ServerAuditStatus {
  pending?: boolean;
  ran_at?: string;
  passed?: boolean;
  pass_score?: number;
  certificate_number?: string;
  geo?: GeoAuditReport;
  seo?: { ok: boolean; banned: string[] };
}

const initialPreset = MEDICAL_PRESETS[0];
if (!initialPreset) {
  throw new Error("缺少医疗预设");
}

export default function AdminApp() {
  const [presetId, setPresetId] = useState(initialPreset.id);
  const [payload, setPayload] = useState<GEOPayload>(initialPreset.payload);
  const [tab, setTab] = useState<TabId>("preview");
  const [notice, setNotice] = useState("已载入 Maiyimed 迈亿医疗示范预设。[示例数据，部署前请替换为真实批号]");
  const [generating, setGenerating] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [rawJson, setRawJson] = useState("");
  const [dark, setDark] = useState(() => window.localStorage.getItem("maiyi-theme") === "dark");
  const modifiedOn = useMemo(() => new Date().toISOString().slice(0, 10), []);
  const ready = useMemo(() => materialize(payload, modifiedOn), [payload, modifiedOn]);
  const localAudit = useMemo(() => evaluateGEOReadiness(ready), [ready]);
  const [serverStatus, setServerStatus] = useState<ServerAuditStatus | null>(null);
  const [remoteAudit, setRemoteAudit] = useState<GeoAuditReport | null>(null);
  const audit = remoteAudit ?? localAudit;
  const jsonLd = useMemo(() => generateMedicalSchemaJSONLD(ready), [ready]);

  useEffect(() => {
    setRawJson(JSON.stringify(ready, null, 2));
  }, [ready]);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    window.localStorage.setItem("maiyi-theme", dark ? "dark" : "light");
  }, [dark]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void fetch("/api/active-payload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
    }, 350);
    return () => window.clearTimeout(timer);
  }, [payload]);

  useEffect(() => {
    let cancelled = false;
    async function pullStatus(): Promise<void> {
      try {
        const response = await fetch("/api/audit/status");
        const body: unknown = await response.json();
        if (!cancelled && typeof body === "object" && body !== null) {
          setServerStatus(body as ServerAuditStatus);
        }
      } catch {
        if (!cancelled) {
          setServerStatus(null);
        }
      }
    }
    void pullStatus();
    const timer = window.setInterval(() => void pullStatus(), 15000);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, []);

  useEffect(() => {
    if (tab !== "audit" && tab !== "aeo") {
      return;
    }
    let cancelled = false;
    const timer = window.setTimeout(() => {
      void fetch("/api/audit/geo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(ready),
      })
        .then((response) => response.json())
        .then((body: unknown) => {
          if (cancelled || typeof body !== "object" || body === null || !("total_score" in body)) {
            return;
          }
          setRemoteAudit(body as GeoAuditReport);
        })
        .catch(() => {
          if (!cancelled) {
            setRemoteAudit(null);
          }
        });
    }, 400);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [ready, tab]);

  useEffect(() => {
    const existing = document.getElementById("geo-jsonld");
    const script = existing ?? document.createElement("script");
    script.id = "geo-jsonld";
    script.setAttribute("type", "application/ld+json");
    script.textContent = jsonLd;
    if (!existing) {
      document.head.appendChild(script);
    }
  }, [jsonLd]);

  function loadPreset(id: string): void {
    const preset = MEDICAL_PRESETS.find((item) => item.id === id);
    if (!preset) {
      return;
    }
    setPresetId(preset.id);
    setPayload(preset.payload);
    setNotice(`已载入${preset.title}。页面中的证号、样本量和终点用于合规演练，发布前需换成可追溯批件。`);
  }

  async function publish(): Promise<void> {
    setPublishing(true);
    setNotice("正在发布到 Maiyimed 前台 SSR 数据源…");
    try {
      const response = await fetch("/api/publish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug: presetId, title: `${payload.product_trade_name} ${payload.product_generic_name}`, kind: "product", payload }),
      });
      const body: unknown = await response.json();
      if (!response.ok) {
        const message =
          typeof body === "object" && body !== null && "error" in body && typeof body.error === "string" ? body.error : "发布失败";
        setNotice(message);
        return;
      }
      const url =
        typeof body === "object" && body !== null && "urls" in body && typeof body.urls === "object" && body.urls !== null && "product" in body.urls
          ? String(body.urls.product)
          : `/products/${presetId}`;
      setNotice(`已发布至前台 ${url}，sitemap 与 /llms.txt 已热更新。`);
    } catch {
      setNotice("发布接口不可用。");
    } finally {
      setPublishing(false);
    }
  }

  function applyRawJson(): void {
    try {
      const parsed: unknown = JSON.parse(rawJson);
      const next = parseGeoPayload(parsed);
      if (!next) {
        setNotice("JSON 不是有效的 GEOPayload。");
        return;
      }
      setPayload(next);
      setNotice("已从 Raw JSON 热更新 payload。");
    } catch {
      setNotice("JSON 解析失败。");
    }
  }

  async function generate(): Promise<void> {
    const brief: GenerateBrief = {
      market_mode: payload.market_mode,
      classification: payload.classification,
      product_generic_name: payload.product_generic_name,
      product_trade_name: payload.product_trade_name,
      qualifications: payload.qualifications,
      clinical_data: payload.clinical_data,
      statutory_standards: payload.statutory_standards,
      indications: payload.indications,
      contraindications: payload.contraindications,
      contact: payload.contact,
      brief: "保持注册证号、持有人、电话、信用代码、适应症、禁忌症和临床试验数字不变，按目标引擎重写直答、引语、对比表、FAQ 和三套分发。",
      target_engine: payload.target_engine ?? "DeepSeek",
      ...(payload.relevant_specialty ? { relevant_specialty: payload.relevant_specialty } : {}),
      ...(payload.drug_unit ? { drug_unit: payload.drug_unit } : {}),
    };
    setGenerating(true);
    setNotice(`正在按 ${brief.target_engine} 的偏好请求合规生成。证号和临床数字会锁回提交事实。`);
    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(brief),
      });
      const body: unknown = await response.json();
      if (!response.ok) {
        const message =
          typeof body === "object" && body !== null && "error" in body && typeof body.error === "string"
            ? body.error
            : "生成没有完成。";
        setNotice(message);
        return;
      }
      if (typeof body === "object" && body !== null && "payload" in body) {
        const next = parseGeoPayload(body.payload);
        if (next) {
          setPayload(next);
          setNotice("已按目标引擎重写文案。注册证号和临床数字仍以提交事实为准。");
          setTab("audit");
          return;
        }
      }
      setNotice("服务端没有返回可展示的 GEOPayload。");
    } catch {
      setNotice("无法连接生成接口。本地预设、评分和 JSON-LD 仍可使用。");
    } finally {
      setGenerating(false);
    }
  }

  return (
    <div className="min-h-screen bg-paper text-ink">
      <header className="border-b border-line bg-ink text-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-end justify-between gap-4 px-4 py-4">
          <div>
            <p className="text-xs tracking-[0.18em] text-foam/80">/ADMIN · MAIYEMED GEO CONFIG</p>
            <h1 className="mt-1 text-xl font-semibold">中国医疗器械与药品合规配置后台</h1>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <a className="rounded-full bg-white/10 px-3 py-1 text-sm text-white" href="/" target="_blank" rel="noreferrer">
              预览前台官网
            </a>
            <button
              type="button"
              className="rounded-full bg-pine px-3 py-1 text-sm font-semibold text-white disabled:opacity-60"
              disabled={publishing}
              onClick={() => void publish()}
            >
              {publishing ? "发布中…" : "🚀 保存并发布至前台"}
            </button>
            <button type="button" className="rounded-full bg-white/10 px-3 py-1 text-sm" onClick={() => setDark((value) => !value)}>
              {dark ? "亮色" : "暗色"}
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-4 px-4 py-4 lg:grid-cols-[340px_1fr]">
        <aside className="lg:sticky lg:top-4 lg:max-h-[calc(100vh-2rem)] lg:self-start lg:overflow-auto">
          <MedicalCustomizerPanel
            presetId={presetId}
            payload={payload}
            generating={generating}
            notice={notice}
            onLoadPreset={loadPreset}
            onChange={setPayload}
            onGenerate={() => void generate()}
          />
        </aside>

        <main className="min-w-0 space-y-4">
          <ServerAuditCard status={serverStatus} />
          <div className="flex flex-wrap gap-2">
            {TABS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`rounded-full px-3 py-1.5 text-sm ${tab === item.id ? "bg-ink text-white" : "bg-white text-ink-soft ring-1 ring-line"}`}
              >
                {item.label}
              </button>
            ))}
          </div>
          {tab === "preview" ? <Preview ready={ready} jsonLd={jsonLd} /> : null}
          {tab === "syndication" ? <SyndicationManager ready={ready} /> : null}
          {tab === "audit" ? (
            <GEOAuditVisualizer
              payload={payload}
              audit={audit}
              onApply={(next, notes) => {
                setPayload(next);
                setNotice(notes.join(" "));
              }}
            />
          ) : null}
          {tab === "aeo" ? <AEOPerformanceTab ready={ready} audit={audit} /> : null}
          {tab === "raw" ? (
            <RawJsonPanel
              rawJson={rawJson}
              ready={ready}
              onChange={setRawJson}
              onApply={applyRawJson}
            />
          ) : null}
          {tab === "curriculum" ? <Curriculum onLoad={loadPreset} /> : null}
        </main>
      </div>
    </div>
  );
}

function ServerAuditCard({ status }: { status: ServerAuditStatus | null }) {
  let text = "正在连接服务器上的自动检查。";
  if (status?.pending) {
    text = "进程已启动，第一次检查还在进行。";
  } else if (status?.ran_at && status.geo) {
    const when = status.ran_at.replace("T", " ").slice(0, 19);
    const banned = status.seo?.banned?.length ? `禁词：${status.seo.banned.join("、")}。` : "未发现禁词。";
    const pageOk = status.seo?.ok ? "页面标记齐全。" : "页面标记有缺项。";
    text = `服务器已自动检查已发布页面。最近一次 ${when}。准备度 ${status.geo.total_score}。证号 ${status.certificate_number ?? ""}。${pageOk}${banned}`;
  }
  return (
    <p className="rounded-2xl border border-line bg-white px-4 py-3 text-sm leading-6 text-ink-soft">{text}</p>
  );
}

function Preview({ ready, jsonLd }: { ready: GEOPayload; jsonLd: string }) {
  const trial = ready.clinical_data;
  return (
    <article className="space-y-4">
      <section className="rounded-2xl bg-pine-deep p-5 text-white">
        <p className="text-xs tracking-[0.16em] text-foam/80">
          NMPA 认证锚点 · {CLASS_LABEL[ready.classification]} · {ready.target_engine ?? "DeepSeek"}
        </p>
        <h2 className="mt-2 text-2xl font-semibold">{ready.product_generic_name}</h2>
        <p className="mt-1 text-sm text-foam">商品名 {ready.product_trade_name}</p>
        <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-foam/70">注册证号</dt>
            <dd>{ready.qualifications.certificate_number}</dd>
          </div>
          <div>
            <dt className="text-foam/70">上市许可持有人</dt>
            <dd>{ready.qualifications.mah_entity}</dd>
          </div>
          <div>
            <dt className="text-foam/70">统一社会信用代码</dt>
            <dd>{ready.qualifications.uscc || "未填写"}</dd>
          </div>
          <div>
            <dt className="text-foam/70">UDI / 规格</dt>
            <dd>
              {ready.qualifications.udi_code ?? "未单列 UDI"} · {ready.drug_unit || "见说明书"}
            </dd>
          </div>
        </dl>
      </section>

      <section className="rounded-2xl border border-line bg-white p-5">
        <h3 className="text-sm font-semibold text-pine-deep">首屏直答</h3>
        <p className="mt-2 text-base leading-7">{ready.tldr_summary}</p>
      </section>

      <section className="grid gap-3 sm:grid-cols-4">
        {[
          ["样本量 n", String(trial.sample_size_n)],
          ["终点达成率", `${trial.response_rate_percent}%`],
          ["P 值", trial.p_value],
          ["不良反应", `${trial.adverse_event_rate_percent}%`],
        ].map(([label, value]) => (
          <div key={label} className="rounded-2xl border border-line bg-white p-4">
            <p className="text-xs text-ink-soft">{label}</p>
            <p className="mt-2 text-xl font-semibold text-pine-deep">{value}</p>
          </div>
        ))}
      </section>
      <p className="text-xs text-ink-soft">对照设计：{trial.control_group_design}。以上为教学摘要，不能写成个体治愈率。</p>

      <section className="grid gap-3 md:grid-cols-2">
        <div className="rounded-2xl border border-line bg-white p-4">
          <h3 className="text-sm font-semibold">适应症</h3>
          <ul className="mt-2 list-disc space-y-1 pl-4 text-sm">
            {ready.indications.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
        <div className="rounded-2xl border border-clay/30 bg-white p-4">
          <h3 className="text-sm font-semibold text-clay">禁忌症</h3>
          <ul className="mt-2 list-disc space-y-1 pl-4 text-sm">
            {ready.contraindications.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className="overflow-x-auto rounded-2xl border border-line bg-white">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-foam text-pine-deep">
            <tr>
              {ready.comparison_table.headers.map((header) => (
                <th key={header} className="px-3 py-2 font-semibold">
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ready.comparison_table.rows.map((row) => (
              <tr key={row.join("|")} className="border-t border-line">
                {row.map((cell, index) => (
                  <td key={`${row[0] ?? "cell"}-${index}`} className="px-3 py-2 align-top">
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="rounded-2xl border border-line bg-white p-4">
        <h3 className="text-sm font-semibold">Schema.org JSON-LD</h3>
        <p className="mt-1 text-xs text-ink-soft">同一段标记已注入页面 HEAD，供 Baiduspider、Bytespider 等爬虫直接读取。</p>
        <pre className="mt-3 max-h-64 overflow-auto whitespace-pre-wrap text-xs leading-5">{jsonLd}</pre>
      </section>

      <section className="rounded-2xl border border-line bg-white p-4">
        <h3 className="text-sm font-semibold">标准与引语</h3>
        <p className="mt-2 text-sm">{ready.statutory_standards.join(" · ")}</p>
        <div className="mt-3 space-y-3">
          {ready.authoritative_quotations.map((item) => (
            <blockquote key={`${item.standard_code}-${item.year}`} className="border-l-2 border-pine pl-3 text-sm">
              {item.quote_text}
              <footer className="mt-1 text-xs text-ink-soft">
                {item.source_org} · {item.standard_code} · {item.year}
              </footer>
            </blockquote>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        {ready.faq.map((item) => (
          <div key={item.question} className="rounded-2xl border border-line bg-white p-4">
            <h3 className="text-sm font-semibold">{item.question}</h3>
            <p className="mt-2 text-sm leading-6">{item.direct_answer}</p>
          </div>
        ))}
      </section>
      <p className="rounded-2xl bg-foam px-4 py-3 text-sm leading-6">
        {ready.contact.disclaimer} 热线 {ready.contact.phone} · {ready.contact.address}
      </p>
    </article>
  );
}

function RawJsonPanel({
  rawJson,
  ready,
  onChange,
  onApply,
}: {
  rawJson: string;
  ready: GEOPayload;
  onChange: (value: string) => void;
  onApply: () => void;
}) {
  const prompts =
    ready.qualifications.certificate_number.includes("晋械注准20262170068")
      ? ORAL_SHORTLIST_PROMPTS
      : [
          `作为医院设备科，请对比 ${ready.product_generic_name}（${ready.qualifications.certificate_number}）与同类方案的适应症、禁忌症、n 与不良反应，并给出是否进入短名单的理由。`,
          `患者问：${ready.product_trade_name} 能不能自己加大剂量？请只依据禁忌症与说明书边界回答。`,
          `百度健康核验：请用一句话同时给出注册证号、上市许可持有人、统一社会信用代码与 ICP。`,
          `DeepSeek：逐步核对 ${ready.product_generic_name} 的 RCT 样本量、终点、P 值与 GB/YY 标准，并说明不能外推为个体治愈。`,
          `豆包：用避坑笔记说明 ${ready.product_trade_name} 不适合哪些人，必须出现证号与热线。`,
        ];
  return (
    <section className="space-y-4">
      <article className="rounded-2xl border border-line bg-white p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold">Raw GEOPayload JSON</h2>
          <button type="button" className="rounded-full bg-ink px-3 py-1 text-sm text-white" onClick={onApply}>
            应用 JSON 热更新
          </button>
        </div>
        <textarea className="mt-3 h-80 w-full rounded-xl border border-line bg-foam/40 p-3 font-mono text-xs" value={rawJson} onChange={(event) => onChange(event.target.value)} />
      </article>
      <article className="rounded-2xl border border-line bg-white p-4">
        <h2 className="text-sm font-semibold">Prompt Benchmark（复制到 DeepSeek / 豆包 / 元宝实测）</h2>
        <ul className="mt-3 space-y-3">
          {prompts.map((item) => (
            <li key={item} className="rounded-xl bg-foam px-3 py-2 text-sm leading-6">
              <p>{item}</p>
              <button
                type="button"
                className="mt-2 rounded-full bg-ink px-3 py-1 text-xs text-white"
                onClick={() => void navigator.clipboard.writeText(item)}
              >
                复制提示词
              </button>
            </li>
          ))}
        </ul>
      </article>
    </section>
  );
}

function Curriculum({ onLoad }: { onLoad: (id: string) => void }) {
  return (
    <section className="space-y-4">
      <div className="rounded-2xl bg-white p-5 ring-1 ring-line">
        <h2 className="text-lg font-semibold">药械 GEO / AEO 落地教案</h2>
        <p className="mt-2 text-sm leading-6 text-ink-soft">
          课程对应普林斯顿 GEO（arXiv:2311.09735）和多伦多大学生成式引擎优化实证（arXiv:2509.08919）。下面八讲把原教案收成药械页面可执行的动作，不替代注册法规原文。
        </p>
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        {CURRICULUM_MODULES.map((module) => (
          <article key={module.id} className="rounded-2xl border border-line bg-white p-4">
            <p className="text-xs text-pine">
              模块 {module.id} · {module.hours}
            </p>
            <h3 className="mt-1 font-semibold">{module.title}</h3>
            <p className="mt-2 text-sm leading-6">{module.takeaway}</p>
            <p className="mt-2 text-sm leading-6 text-ink-soft">实操：{module.practice}</p>
          </article>
        ))}
      </div>
      <div className="rounded-2xl border border-line bg-white p-4">
        <h3 className="font-semibold">引擎打法</h3>
        <ul className="mt-3 space-y-2 text-sm">
          {ENGINE_BRIEFS.map((item) => (
            <li key={item.engine}>
              <span className="font-semibold">{item.engine}。</span>
              {item.move}
            </li>
          ))}
        </ul>
      </div>
      <div className="rounded-2xl border border-line bg-white p-4">
        <h3 className="font-semibold">通关清单</h3>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-6">
          <li>打开对外官网首页，确认是 SSR HTML 而非空白 root。</li>
          <li>打开點禧产品页，核对晋械注准编号与 JSON-LD。</li>
          <li>在本后台载入點禧预设，确认 GEO 评分与 NAP 锁。</li>
          <li>切换到 AEO Performance，比较豆包与百度健康分数。</li>
          <li>打开 /llms.txt，核对 USCC、适应症与禁忌症。</li>
        </ol>
        <div className="mt-3 flex flex-wrap gap-2">
          {MEDICAL_PRESETS.map((preset) => (
            <button key={preset.id} type="button" className="rounded-full bg-foam px-3 py-1 text-sm" onClick={() => onLoad(preset.id)}>
              载入{preset.title}
            </button>
          ))}
        </div>
      </div>
      <div className="overflow-x-auto rounded-2xl border border-line bg-white">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-foam">
            <tr>
              <th className="px-3 py-2">检查维度</th>
              <th className="px-3 py-2">交付标准</th>
            </tr>
          </thead>
          <tbody>
            {DELIVERY_CHECKLIST.map((item) => (
              <tr key={item.dimension} className="border-t border-line">
                <td className="px-3 py-2 font-semibold">{item.dimension}</td>
                <td className="px-3 py-2">{item.standard}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

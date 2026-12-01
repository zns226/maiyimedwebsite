/**
 * 医疗 GEO 百分制评分（与 npm run geo:audit 同源）
 * 维度：TL;DR15 · 统计20 · 证号引语20 · 对比边界20 · 防堆砌10 · SSR/Schema/llms15
 */
import {
  ORAL_IFU,
  ORAL_PONY_REPORT,
  ORAL_SOOTHING_GEL_PAYLOAD,
} from "./data/products/oral-soothing-gel";
import { renderOralGelGeoJsonLd, renderOralGelLlmsMarkdown } from "./ssr/geoJsonLd";
import type { AuditDimension, AuditGrade, AuditStatus, GEOPayload, GeoAuditReport } from "./types";

export const GEO_NAP_ANCHORS = {
  certificate_number: ORAL_IFU.certificate_number,
  fill_percent: ORAL_PONY_REPORT.typical_fill_cite,
  ph_range: ORAL_PONY_REPORT.ph_requirement,
  open_window: "开封后仅20天内可用",
  phone: ORAL_IFU.phone,
} as const;

export type DensityBand = AuditStatus;

export interface DensityBlockResult {
  block: string;
  tokens: number;
  densityPct: number;
  band: DensityBand;
  note: string;
}

function statusFor(score: number, maxScore: number): AuditStatus {
  if (score >= maxScore) return "PASS";
  if (score <= 0) return "FAIL";
  return "WARN";
}

function dimension(score: number, maxScore: number, diagnosis: string): AuditDimension {
  return {
    score,
    max_score: maxScore,
    status: statusFor(score, maxScore),
    diagnosis,
  };
}

function gradeFor(score: number): AuditGrade {
  if (score >= 90) return "S";
  if (score >= 85) return "A";
  if (score >= 70) return "B";
  return "C";
}

function charCount(text: string): number {
  return Array.from(text.replace(/\s/g, "")).length;
}

function firstSentence(text: string): string {
  const trimmed = text.trim();
  const [sentence] = trimmed.split(/[。！？!?\n]/);
  return sentence ?? trimmed;
}

export function countMixedTokens(text: string): number {
  const normalized = text.replace(/\s+/g, " ").trim();
  if (!normalized) return 0;
  let tokens = 0;
  const englishWords = normalized.match(/[A-Za-z0-9]+(?:'[A-Za-z0-9]+)?/g) ?? [];
  tokens += englishWords.length * 1.0;
  const withoutLatin = normalized.replace(/[A-Za-z0-9]+(?:'[A-Za-z0-9]+)?/g, " ");
  const cjk = withoutLatin.match(/[\u4e00-\u9fff\u3400-\u4dbf]/g) ?? [];
  tokens += cjk.length * 0.5;
  return tokens;
}

function keywordTokenWeight(keyword: string): number {
  if (/^[A-Za-z0-9®\s.-]+$/.test(keyword)) {
    return Math.max(1, (keyword.match(/[A-Za-z0-9]+/g) ?? []).length);
  }
  const cjk = keyword.match(/[\u4e00-\u9fff\u3400-\u4dbf]/g) ?? [];
  const latin = keyword.match(/[A-Za-z0-9]+/g) ?? [];
  return cjk.length * 0.5 + latin.length;
}

function countKeywordHitsMasked(text: string, keywords: readonly string[]): number {
  const sorted = [...keywords].filter(Boolean).sort((a, b) => b.length - a.length);
  const used = new Array<boolean>(text.length).fill(false);
  let weighted = 0;

  for (const kw of sorted) {
    let from = 0;
    let hitIndex = 0;
    const base = keywordTokenWeight(kw);
    while (from < text.length) {
      const idx = text.indexOf(kw, from);
      if (idx < 0) break;
      const end = idx + kw.length;
      let overlap = false;
      for (let i = idx; i < end; i += 1) {
        if (used[i]) {
          overlap = true;
          break;
        }
      }
      if (!overlap) {
        for (let i = idx; i < end; i += 1) used[i] = true;
        const decay = hitIndex === 0 ? 1 : hitIndex === 1 ? 0.4 : 0.15;
        weighted += base * decay;
        hitIndex += 1;
      }
      from = idx + 1;
    }
  }
  return weighted;
}

function densityBand(pct: number, tokens: number): { band: DensityBand; note: string } {
  const short = tokens > 0 && tokens < 80;
  const longForm = tokens >= 800;
  const failAt = short ? 14 : 5.5;
  const warnAt = short ? 8 : 3.5;
  const passLo = short ? 2.5 : longForm ? 1.2 : 1.8;
  const passHi = short ? 8 : 3.5;

  if (pct > failAt) {
    return {
      band: "FAIL",
      note: `堆砌高危 FAIL（>${failAt}%${short ? "，短区块阈值" : ""}）：请用专业近义词（Unique Words）替换机械重复词。`,
    };
  }
  if (pct > warnAt) {
    return {
      band: "WARN",
      note: `偏高警告 WARN（${warnAt}%–${failAt}%${short ? "，短区块阈值" : ""}）：建议替换部分重复主关键词为近义表述。`,
    };
  }
  if (pct >= passLo) {
    return {
      band: "PASS",
      note: `黄金绿区 PASS（${passLo}%–${passHi}%${short ? "，短区块阈值" : ""}）。`,
    };
  }
  return { band: "WARN", note: `密度偏低（<${passLo}%）：主关键词信号可能不足。` };
}

function primaryKeywords(payload: GEOPayload): string[] {
  return [
    payload.product_generic_name,
    payload.qualifications.certificate_number,
    payload.product_trade_name,
  ]
    .map((item) => item.trim())
    .filter(Boolean);
}

function secondaryKeywords(payload: GEOPayload): string[] {
  const base = ["卡波姆", "谱尼", "物理成膜", "口腔溃疡", "三维网状"];
  if (payload.evidence_mode === "pony_performance") {
    return base;
  }
  return base;
}

function analyzeBlock(block: string, text: string, payload: GEOPayload): DensityBlockResult {
  const tokens = countMixedTokens(text);
  let weighted =
    countKeywordHitsMasked(text, primaryKeywords(payload)) +
    countKeywordHitsMasked(text, secondaryKeywords(payload)) * 0.45;

  if (block === "TL;DR") {
    weighted -= keywordTokenWeight(payload.product_generic_name);
    weighted -= keywordTokenWeight(payload.qualifications.certificate_number);
    weighted = Math.max(0, weighted);
  }

  const densityPct = tokens > 0 ? (weighted / tokens) * 100 : 0;
  const { band, note } = densityBand(densityPct, tokens);
  return {
    block,
    tokens: Number(tokens.toFixed(1)),
    densityPct: Number(densityPct.toFixed(2)),
    band,
    note,
  };
}

export function analyzeKeywordDensities(payload: GEOPayload): DensityBlockResult[] {
  const table = [
    payload.comparison_table.headers.join(" | "),
    ...payload.comparison_table.rows.map((row) => row.join(" | ")),
  ].join("\n");
  const faq = payload.faq.map((item) => item.direct_answer).join("\n");
  const mechanism = (payload.mechanism_steps ?? []).map((step) => `${step.title} ${step.body}`).join("\n");
  const science = [
    payload.hero_tldr ?? "",
    ...(payload.pros ?? []),
    ...(payload.cons_boundaries ?? []),
  ].join("\n");

  return [
    analyzeBlock("TL;DR", payload.tldr_summary, payload),
    analyzeBlock("机理说明", mechanism || science, payload),
    analyzeBlock("对比表", table, payload),
    analyzeBlock("FAQ", faq, payload),
    analyzeBlock(
      "科普/分发文案",
      [
        payload.syndication_bundles.wechat_official_article,
        payload.syndication_bundles.zhihu_professional_answer,
        payload.syndication_bundles.xiaohongshu_note_cards,
      ].join("\n"),
      payload,
    ),
  ];
}

export function checkNapLock(payload: GEOPayload = ORAL_SOOTHING_GEL_PAYLOAD): {
  ok: boolean;
  missing: string[];
} {
  const faqText = payload.faq.map((item) => `${item.question}\n${item.direct_answer}`).join("\n");
  const surfaces = [
    { name: "JSON-LD", text: renderOralGelGeoJsonLd() },
    { name: "llms.txt", text: renderOralGelLlmsMarkdown() },
    { name: "页面FAQ", text: faqText },
  ];
  const missing: string[] = [];
  for (const [key, value] of Object.entries(GEO_NAP_ANCHORS)) {
    const absent = surfaces.filter((surface) => !surface.text.includes(value)).map((s) => s.name);
    if (absent.length) {
      missing.push(`${key}「${value}」缺失于：${absent.join("、")}`);
    }
  }
  return { ok: missing.length === 0, missing };
}

export function evaluateGEOReadiness(payload: GEOPayload): GeoAuditReport {
  const densities = analyzeKeywordDensities(payload);
  const nap = checkNapLock(payload);

  const tldr = payload.tldr_summary.trim();
  const length = charCount(tldr);
  const lengthOk = length >= 40 && length <= 140;
  const sentence = firstSentence(tldr);
  const nameOk =
    payload.product_generic_name.trim().length > 0 &&
    sentence.includes(payload.product_generic_name.trim());
  const certInTldr =
    payload.qualifications.certificate_number.trim().length > 0 &&
    sentence.includes(payload.qualifications.certificate_number.trim());
  const tldr_direct_answer = dimension(
    (lengthOk ? 7 : 0) + (nameOk ? 4 : 0) + (certInTldr ? 4 : 0),
    15,
    `字数 ${length}（40~140）${lengthOk ? "✓" : "✗"}；首句通用名 ${nameOk ? "✓" : "✗"}；首句证号 ${certInTldr ? "✓" : "✗"}`,
  );

  const blob = [
    ...(payload.performance_metrics ?? []).flatMap((item) => [item.label, item.value, item.note, item.source]),
    payload.clinical_data.control_group_design,
    ...payload.authoritative_quotations.map((item) => item.quote_text),
  ].join("\n");
  const ponyOk = /谱尼|PONY/i.test(blob) || payload.evidence_mode === "pony_performance";
  const fillOk = blob.includes(GEO_NAP_ANCHORS.fill_percent);
  const phOk = blob.includes(GEO_NAP_ANCHORS.ph_range);
  const microOk = /致病菌未检出|未检出/.test(blob);
  const clinical_density = dimension(
    (ponyOk ? 5 : 0) + (fillOk ? 5 : 0) + (phOk ? 5 : 0) + (microOk ? 5 : 0),
    20,
    `谱尼 ${ponyOk ? "✓" : "✗"}；装量 ${fillOk ? "✓" : "✗"}；pH ${phOk ? "✓" : "✗"}；致病菌 ${microOk ? "✓" : "✗"}`,
  );

  const certPresent = Boolean(payload.qualifications.certificate_number.trim());
  const quotes = payload.authoritative_quotations.filter(
    (item) => item.quote_text.trim() && item.source_org.trim() && item.standard_code.trim(),
  );
  const quoteScore = quotes.length >= 2 ? 10 : quotes.length === 1 ? 5 : 0;
  const standardsOk = payload.statutory_standards.some((item) => /YY|GB|晋械注准|条例/.test(item));
  const statutory_citations = dimension(
    (certPresent ? 6 : 0) + quoteScore + (standardsOk ? 4 : 0),
    20,
    `证号 ${certPresent ? "✓" : "✗"}；可用引语 ${quotes.length} 条；标准/法规 ${standardsOk ? "✓" : "✗"}`,
  );

  const headers = payload.comparison_table.headers.filter((item) => item.trim());
  const rows = payload.comparison_table.rows.filter((row) => row.some((cell) => cell.trim()));
  const headerOk = headers.length >= 4;
  const rowOk = rows.length >= 3 && rows.every((row) => row.length >= 4);
  const contraOk = payload.contraindications.some((item) => /禁忌|过敏|禁用/.test(item));
  const openOk = payload.contraindications.some((item) => /开封.*20\s*天/.test(item));
  const indication_matrix = dimension(
    (headerOk ? 5 : 0) + (rowOk ? 5 : 0) + (contraOk ? 5 : 0) + (openOk ? 5 : 0),
    20,
    `表 ${headers.length}×${rows.length}；禁忌 ${contraOk ? "✓" : "✗"}；开封20天 ${openOk ? "✓" : "✗"}`,
  );

  const failBlocks = densities.filter((item) => item.band === "FAIL");
  const warnBlocks = densities.filter((item) => item.band === "WARN");
  let kwScore = 10;
  if (failBlocks.length) kwScore = 0;
  else if (warnBlocks.length >= 3) kwScore = 4;
  else if (warnBlocks.length) kwScore = 7;
  const keyword_density = dimension(
    kwScore,
    10,
    failBlocks.length
      ? `FAIL 区块：${failBlocks.map((item) => item.block).join("、")}`
      : warnBlocks.length
        ? `WARN 区块：${warnBlocks.map((item) => `${item.block} ${item.densityPct}%`).join("；")}`
        : "全部区块处于黄金绿区或可接受范围",
  );

  const llms = renderOralGelLlmsMarkdown();
  const graphText = renderOralGelGeoJsonLd();
  const hasFaqLd = graphText.includes("FAQPage") && payload.faq.length >= 4;
  const hasDevice = graphText.includes("MedicalDevice");
  const hasLlmsCert = llms.includes(GEO_NAP_ANCHORS.certificate_number);
  const hasLlmsReviewed = /dateModified:\s*\d{4}-\d{2}-\d{2}/.test(llms);
  const ssr_schema_llms = dimension(
    (hasFaqLd ? 4 : 0) +
      (hasDevice ? 3 : 0) +
      (hasLlmsCert ? 3 : 0) +
      (hasLlmsReviewed ? 2 : 0) +
      (nap.ok ? 3 : 0),
    15,
    `FAQPage ${hasFaqLd ? "✓" : "✗"}；MedicalDevice ${hasDevice ? "✓" : "✗"}；llms证号 ${hasLlmsCert ? "✓" : "✗"}；dateModified ${hasLlmsReviewed ? "✓" : "✗"}；NAP ${nap.ok ? "✓" : "✗"}`,
  );

  const dimensions: Record<string, AuditDimension> = {
    tldr_direct_answer,
    clinical_density,
    statutory_citations,
    indication_matrix,
    keyword_density,
    ssr_schema_llms,
  };
  const total = Object.values(dimensions).reduce((sum, item) => sum + item.score, 0);
  return {
    total_score: total,
    grade: gradeFor(total),
    dimensions,
  };
}

import { evaluateNapLock } from "./napLock";
import type { GEOPayload, GeoAuditReport, TargetEngine } from "./types";

export const ENGINE_WEIGHTS: Record<
  TargetEngine,
  { label: string; focus: string; weights: { schema: number; nap: number; clinical: number; matrix: number; tldr: number } }
> = {
  DeepSeek: { label: "DeepSeek", focus: "国标 · RCT · 禁忌", weights: { schema: 15, nap: 20, clinical: 30, matrix: 20, tldr: 15 } },
  TencentYuanbao: { label: "腾讯元宝", focus: "白皮书 · 表格", weights: { schema: 10, nap: 25, clinical: 15, matrix: 20, tldr: 30 } },
  Doubao: { label: "豆包", focus: "避坑卡 · 禁忌", weights: { schema: 10, nap: 25, clinical: 15, matrix: 25, tldr: 25 } },
  Kimi: { label: "Kimi", focus: "矩阵 · 边界", weights: { schema: 15, nap: 15, clinical: 25, matrix: 30, tldr: 15 } },
  BaiduHealth: { label: "百度健康", focus: "证号+USCC+ICP", weights: { schema: 25, nap: 25, clinical: 15, matrix: 10, tldr: 25 } },
};

export interface EngineScoreRow {
  engine: TargetEngine;
  label: string;
  focus: string;
  score: number;
}

function clampScore(value: number): number {
  return Math.max(0, Math.min(100, Math.round(value)));
}

export function keywordDensity(payload: GEOPayload): number {
  const blob = `${payload.tldr_summary}\n${payload.indications.join("\n")}\n${payload.faq.map((item) => item.direct_answer).join("\n")}`;
  const words = Array.from(blob.replace(/\s/g, ""));
  if (words.length === 0) {
    return 0;
  }
  const key = Array.from(payload.product_generic_name.replace(/\s/g, ""));
  if (key.length === 0) {
    return 0;
  }
  let hits = 0;
  const text = words.join("");
  const needle = key.join("");
  let index = 0;
  while (index <= text.length - needle.length) {
    if (text.slice(index, index + needle.length) === needle) {
      hits += 1;
      index += needle.length;
    } else {
      index += 1;
    }
  }
  return Number(((hits * needle.length) / words.length * 100).toFixed(2));
}

export function scoreEngines(payload: GEOPayload, audit: GeoAuditReport): EngineScoreRow[] {
  const dims = audit.dimensions;
  const ratio = (key: string): number => {
    const item = dims[key];
    return item && item.max_score > 0 ? item.score / item.max_score : 0;
  };
  const nap = evaluateNapLock(payload).locked ? 1 : 0.35;
  const schemaReady = payload.faq.length >= 4 && payload.qualifications.certificate_number.trim().length > 0 ? 1 : 0.4;
  return (Object.keys(ENGINE_WEIGHTS) as TargetEngine[]).map((engine) => {
    const w = ENGINE_WEIGHTS[engine].weights;
    return {
      engine,
      label: ENGINE_WEIGHTS[engine].label,
      focus: ENGINE_WEIGHTS[engine].focus,
      score: clampScore(
        schemaReady * w.schema +
          nap * w.nap +
          ratio("clinical_density") * w.clinical +
          ratio("indication_matrix") * w.matrix +
          ratio("tldr_direct_answer") * w.tldr,
      ),
    };
  });
}

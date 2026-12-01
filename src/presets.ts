import { MAIYEMED_PRESET_PAGES } from "./data/maiyemedPresets";
import type { GEOPayload } from "./types";

export interface MedicalPreset {
  id: string;
  title: string;
  audience: string;
  engines: string;
  payload: GEOPayload;
}

export const MEDICAL_PRESETS: MedicalPreset[] = MAIYEMED_PRESET_PAGES.map((page) => ({
  id: page.slug,
  title: page.title,
  audience: page.subtitle,
  engines: page.subtitle,
  payload: page.payload,
}));

export const DIMENSION_LABELS: Record<string, string> = {
  tldr_direct_answer: "首屏 TL;DR 自包含",
  clinical_density: "统计数据密度",
  statutory_citations: "法定证号/原话引语",
  indication_matrix: "对比表与对称边界",
  keyword_density: "关键词防堆砌",
  ssr_schema_llms: "SSR/Schema/llms.txt 完备性",
};

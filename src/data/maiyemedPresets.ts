import { DEVICE_DISCLAIMER } from "../compliance";
import { MAIYEMED_COMPANY, type PublishedPage } from "./maiyemed";
import {
  ORAL_SOOTHING_GEL_DOCUMENTS,
  ORAL_SOOTHING_GEL_PAYLOAD,
  ORAL_SOOTHING_GEL_SLUG,
} from "./products/oral-soothing-gel";

const DEMO = "";

function page(
  partial: Omit<PublishedPage, "updated_at" | "status" | "demo_label"> & { status?: PublishedPage["status"] },
): PublishedPage {
  return {
    ...partial,
    status: partial.status ?? "published",
    demo_label: DEMO,
    updated_at: new Date().toISOString(),
  };
}

const oralDocs = [...ORAL_SOOTHING_GEL_DOCUMENTS];

export const MAIYEMED_PRESET_PAGES: PublishedPage[] = [
  page({
    slug: ORAL_SOOTHING_GEL_SLUG,
    title: "点禧® 口腔溃疡凝胶（晋械注准20262170068）",
    subtitle: "第二类医疗器械 · 1g/支 · 口腔溃疡 / 炎症 / 义齿 / 术后创面疼痛缓解",
    classification_label: "第二类医疗器械",
    kind: "product",
    visual: "oral",
    documents: oralDocs,
    payload: ORAL_SOOTHING_GEL_PAYLOAD,
  }),
];

export const MAIYEMED_CLINICAL_PAGES: PublishedPage[] = [
  page({
    slug: ORAL_SOOTHING_GEL_SLUG,
    title: "点禧® 口腔溃疡凝胶 · 说明书与谱尼测试摘要",
    subtitle: "说明书性能 · 谱尼报告 GTLW2VGA2934295L5 · 生物黏附机理",
    classification_label: "第二类医疗器械",
    kind: "clinical",
    visual: "oral",
    documents: oralDocs,
    payload: ORAL_SOOTHING_GEL_PAYLOAD,
  }),
];

export const PRESET_CONTACT = {
  phone: MAIYEMED_COMPANY.phone,
  address: MAIYEMED_COMPANY.address,
  official_website: MAIYEMED_COMPANY.official_website,
  disclaimer: DEVICE_DISCLAIMER,
};

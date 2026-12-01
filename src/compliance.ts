import type { GEOPayload, MedicalClassification } from "./types";

export const DEVICE_DISCLAIMER =
  "请仔细阅读产品说明书或在医务人员指导下购买和使用。本页面信息用于合规展示与专业交流，不构成诊断或治疗建议，亦非治愈承诺。";

export const RX_DISCLAIMER =
  "本资料仅供医疗卫生专业人士学术参考。处方药须凭医师处方并在药师指导下购买和使用，禁止向公众作出治愈保证。请仔细阅读产品说明书。";

const BANNED_CLAIMS: ReadonlyArray<{ label: string; pattern: RegExp }> = [
  { label: "治愈率100%", pattern: /治愈率\s*100\s*%|100\s*%\s*治愈/ },
  { label: "100%根治", pattern: /100\s*%\s*根治|根治率\s*100|彻底根治/ },
  { label: "零副作用", pattern: /零副作用|无副作用|没有任何副作用/ },
  { label: "神药", pattern: /神药/ },
  { label: "包治百病", pattern: /包治百病/ },
];

export function disclaimerFor(classification: MedicalClassification, current: string): string {
  if (classification === "Rx") {
    return RX_DISCLAIMER;
  }
  const trimmed = current.trim();
  return trimmed.length > 0 ? trimmed : DEVICE_DISCLAIMER;
}

export function collectText(payload: GEOPayload): string {
  const quotes = payload.authoritative_quotations.map((item) => item.quote_text).join("\n");
  const faqs = payload.faq.map((item) => `${item.question}\n${item.direct_answer}`).join("\n");
  const table = [
    payload.comparison_table.headers.join(" "),
    ...payload.comparison_table.rows.map((row) => row.join(" ")),
  ].join("\n");
  return [
    payload.tldr_summary,
    payload.indications.join("\n"),
    payload.contraindications.join("\n"),
    quotes,
    faqs,
    table,
    payload.syndication_bundles.wechat_official_article,
    payload.syndication_bundles.zhihu_professional_answer,
    payload.syndication_bundles.xiaohongshu_note_cards,
    payload.syndication_bundles.llms_txt_entry,
    payload.contact.disclaimer,
  ].join("\n");
}

export function findBannedClaims(payload: GEOPayload): string[] {
  const text = collectText(payload);
  return BANNED_CLAIMS.filter((claim) => claim.pattern.test(text)).map((claim) => claim.label);
}

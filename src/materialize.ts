import { disclaimerFor } from "./compliance";
import { renderLlmsTxt } from "./renderLlmsTxt";
import type { GEOPayload } from "./types";

const TOKEN_PATTERN = /\{\{(generic|trade|certificate|mah|phone|indication|disclaimer|contraindications|uscc)\}\}/g;

export function materialize(payload: GEOPayload, modifiedOn?: string): GEOPayload {
  const disclaimer = disclaimerFor(payload.classification, payload.contact.disclaimer);
  const locked: GEOPayload = {
    ...payload,
    contact: { ...payload.contact, disclaimer },
  };
  const indication = locked.indications.join("；");
  const tokens: Record<string, string> = {
    generic: locked.product_generic_name,
    trade: locked.product_trade_name,
    certificate: locked.qualifications.certificate_number,
    mah: locked.qualifications.mah_entity,
    phone: locked.contact.phone,
    indication,
    disclaimer,
    contraindications: locked.contraindications.join("；"),
    uscc: locked.qualifications.uscc?.trim() ?? "",
  };
  const fill = (text: string): string => text.replace(TOKEN_PATTERN, (_match, key: string) => tokens[key] ?? "");
  const date = modifiedOn ?? new Date().toISOString().slice(0, 10);
  const withBundles: GEOPayload = {
    ...locked,
    syndication_bundles: {
      wechat_official_article: fill(locked.syndication_bundles.wechat_official_article),
      zhihu_professional_answer: fill(locked.syndication_bundles.zhihu_professional_answer),
      xiaohongshu_note_cards: fill(locked.syndication_bundles.xiaohongshu_note_cards),
      llms_txt_entry: "",
    },
  };
  return {
    ...withBundles,
    syndication_bundles: {
      ...withBundles.syndication_bundles,
      llms_txt_entry: renderLlmsTxt(withBundles, date),
    },
  };
}

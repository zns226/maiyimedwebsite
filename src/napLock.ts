import type { GEOPayload } from "./types";

export interface NapChannelHit {
  channel: string;
  matched: boolean;
}

export interface NapFieldReport {
  label: string;
  value: string;
  channels: NapChannelHit[];
  matched: boolean;
}

export interface NapLockReport {
  locked: boolean;
  fields: NapFieldReport[];
}

const CHANNELS = ["微信公众号", "知乎/丁香园", "小红书", "/llms.txt"] as const;

function textsOf(payload: GEOPayload): string[] {
  return [
    payload.syndication_bundles.wechat_official_article,
    payload.syndication_bundles.zhihu_professional_answer,
    payload.syndication_bundles.xiaohongshu_note_cards,
    payload.syndication_bundles.llms_txt_entry,
  ];
}

function reportField(label: string, value: string, texts: readonly string[]): NapFieldReport | null {
  const trimmed = value.trim();
  if (!trimmed) {
    return null;
  }
  const channels = CHANNELS.map((channel, index) => ({
    channel,
    matched: (texts[index] ?? "").includes(trimmed),
  }));
  return {
    label,
    value: trimmed,
    channels,
    matched: channels.every((item) => item.matched),
  };
}

export function evaluateNapLock(payload: GEOPayload): NapLockReport {
  const texts = textsOf(payload);
  const candidates = [
    reportField("上市许可持有人", payload.qualifications.mah_entity, texts),
    reportField("NMPA 注册证号", payload.qualifications.certificate_number, texts),
    reportField("服务热线", payload.contact.phone, texts),
    reportField("统一社会信用代码", payload.qualifications.uscc ?? "", texts),
    ...payload.indications.map((item, index) => reportField(`适应症 ${index + 1}`, item, texts)),
    ...payload.contraindications.map((item, index) => reportField(`禁忌症 ${index + 1}`, item, texts)),
  ];
  const fields = candidates.filter((item): item is NapFieldReport => item !== null);
  return {
    locked: fields.length > 0 && fields.every((item) => item.matched),
    fields,
  };
}

import { useState } from "react";
import { MEDICAL_PRESETS } from "../presets";
import type { GEOPayload, MarketMode, MedicalClassification, TargetEngine } from "../types";
import { MARKET_MODES, MEDICAL_CLASSIFICATIONS, TARGET_ENGINES } from "../types";

const CLASS_LABEL: Record<MedicalClassification, string> = {
  Class_I: "Ⅰ类医疗器械",
  Class_II: "Ⅱ类医疗器械",
  Class_III: "Ⅲ类医疗器械",
  Rx: "处方药 Rx",
  OTC: "非处方药 OTC",
  IVD: "体外诊断 IVD",
  CrossBorder: "跨境医疗产品",
};

const ENGINE_LABEL: Record<TargetEngine, string> = {
  DeepSeek: "DeepSeek",
  TencentYuanbao: "腾讯元宝",
  Doubao: "字节豆包",
  Kimi: "Kimi",
  BaiduHealth: "百度健康",
};

interface MedicalCustomizerPanelProps {
  presetId: string;
  payload: GEOPayload;
  generating: boolean;
  notice: string;
  onLoadPreset: (id: string) => void;
  onChange: (payload: GEOPayload) => void;
  onGenerate: () => void;
}

export function MedicalCustomizerPanel({
  presetId,
  payload,
  generating,
  notice,
  onLoadPreset,
  onChange,
  onGenerate,
}: MedicalCustomizerPanelProps) {
  function patch(partial: Partial<GEOPayload>): void {
    onChange({ ...payload, ...partial });
  }

  return (
    <div className="space-y-4">
      <section className="rounded-2xl border border-line bg-white p-4">
        <h2 className="text-sm font-semibold text-pine-deep">预设案例</h2>
        <div className="mt-3 space-y-2">
          {MEDICAL_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => onLoadPreset(preset.id)}
              className={`w-full rounded-xl border px-3 py-2 text-left ${presetId === preset.id ? "border-pine bg-foam" : "border-line"}`}
            >
              <span className="block text-sm font-semibold">{preset.title}</span>
              <span className="mt-1 block text-xs text-ink-soft">{preset.engines}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="space-y-3 rounded-2xl border border-line bg-white p-4">
        <h2 className="text-sm font-semibold text-pine-deep">事实锚点</h2>
        <label className="block text-xs">
          目标市场
          <select
            className="mt-1 w-full rounded-lg border border-line px-2 py-1.5"
            value={payload.market_mode}
            onChange={(event) => patch({ market_mode: event.target.value as MarketMode })}
          >
            {MARKET_MODES.map((mode) => (
              <option key={mode} value={mode}>{mode === "CN" ? "中国本土 NMPA" : "出海 FDA / CE"}</option>
            ))}
          </select>
        </label>
        <label className="block text-xs">
          目标 AI 引擎
          <select
            className="mt-1 w-full rounded-lg border border-line px-2 py-1.5"
            value={payload.target_engine ?? "DeepSeek"}
            onChange={(event) => patch({ target_engine: event.target.value as TargetEngine })}
          >
            {TARGET_ENGINES.map((engine) => (
              <option key={engine} value={engine}>{ENGINE_LABEL[engine]}</option>
            ))}
          </select>
        </label>
        <label className="block text-xs">
          管理类别
          <select
            className="mt-1 w-full rounded-lg border border-line px-2 py-1.5"
            value={payload.classification}
            onChange={(event) => patch({ classification: event.target.value as MedicalClassification })}
          >
            {MEDICAL_CLASSIFICATIONS.map((item) => (
              <option key={item} value={item}>{CLASS_LABEL[item]}</option>
            ))}
          </select>
        </label>
        <TextField label="通用名" value={payload.product_generic_name} onChange={(value) => patch({ product_generic_name: value })} />
        <TextField label="商品名" value={payload.product_trade_name} onChange={(value) => patch({ product_trade_name: value })} />
        <TextField
          label="NMPA 注册证号"
          value={payload.qualifications.certificate_number}
          onChange={(value) => patch({ qualifications: { ...payload.qualifications, certificate_number: value } })}
        />
        <TextField
          label="上市许可持有人"
          value={payload.qualifications.mah_entity}
          onChange={(value) => patch({ qualifications: { ...payload.qualifications, mah_entity: value } })}
        />
        <TextField
          label="统一社会信用代码"
          value={payload.qualifications.uscc ?? ""}
          onChange={(value) => patch({ qualifications: { ...payload.qualifications, uscc: value } })}
        />
        <TextField
          label="服务热线"
          value={payload.contact.phone}
          onChange={(value) => patch({ contact: { ...payload.contact, phone: value } })}
        />
        <TextField
          label="临床科室"
          value={payload.relevant_specialty ?? ""}
          onChange={(value) => patch({ relevant_specialty: value })}
        />
        <TextField
          label="规格与剂量"
          value={payload.drug_unit ?? ""}
          onChange={(value) => patch({ drug_unit: value })}
        />
        <label className="block text-xs">
          临床试验样本量 n
          <input
            className="mt-1 w-full rounded-lg border border-line px-2 py-1.5"
            type="number"
            min={0}
            value={payload.clinical_data.sample_size_n}
            onChange={(event) => patch({
              clinical_data: { ...payload.clinical_data, sample_size_n: Number(event.target.value) },
            })}
          />
        </label>
        <TextField
          label="显著性 P 值"
          value={payload.clinical_data.p_value}
          onChange={(value) => patch({ clinical_data: { ...payload.clinical_data, p_value: value } })}
        />
        <TagField
          label="适应症"
          items={payload.indications}
          onChange={(indications) => patch({ indications })}
        />
        <TagField
          label="禁忌症"
          items={payload.contraindications}
          onChange={(contraindications) => patch({ contraindications })}
        />
        <TagField
          label="执行标准"
          items={payload.statutory_standards}
          onChange={(statutory_standards) => patch({ statutory_standards })}
        />
        <label className="block text-xs">
          首屏直答
          <textarea
            className="mt-1 h-28 w-full rounded-lg border border-line px-2 py-1.5"
            value={payload.tldr_summary}
            onChange={(event) => patch({ tldr_summary: event.target.value })}
          />
        </label>
        <button
          type="button"
          disabled={generating}
          onClick={onGenerate}
          className="w-full rounded-xl bg-pine px-3 py-2 text-sm font-semibold text-white disabled:opacity-60"
        >
          {generating ? "正在合成…" : "⚡ AI 重新合成合规落地页"}
        </button>
        <p className="text-xs leading-5 text-ink-soft">{notice}</p>
      </section>
    </div>
  );
}

function TextField({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return (
    <label className="block text-xs">
      {label}
      <input className="mt-1 w-full rounded-lg border border-line px-2 py-1.5" value={value} onChange={(event) => onChange(event.target.value)} />
    </label>
  );
}

function TagField({ label, items, onChange }: { label: string; items: string[]; onChange: (items: string[]) => void }) {
  const [draft, setDraft] = useState("");
  function add(): void {
    const next = draft.trim();
    if (!next) {
      return;
    }
    onChange([...items, next]);
    setDraft("");
  }
  return (
    <div className="text-xs">
      <span>{label}</span>
      <div className="mt-1 flex flex-wrap gap-1">
        {items.map((item, index) => (
          <button
            key={`${item}-${index}`}
            type="button"
            className="rounded-full bg-foam px-2 py-1 text-left"
            onClick={() => onChange(items.filter((_, itemIndex) => itemIndex !== index))}
          >
            {item} ×
          </button>
        ))}
      </div>
      <div className="mt-1 flex gap-1">
        <input
          className="w-full rounded-lg border border-line px-2 py-1.5"
          value={draft}
          placeholder="回车添加，点击标签删除"
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              add();
            }
          }}
        />
        <button type="button" className="rounded-lg bg-ink px-2 text-white" onClick={add}>添加</button>
      </div>
    </div>
  );
}

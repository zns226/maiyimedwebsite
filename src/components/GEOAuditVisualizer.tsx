import { autoFixGeoPayload } from "../autoFix";
import { DIMENSION_LABELS } from "../presets";
import type { AuditGrade, GEOPayload, GeoAuditReport } from "../types";

const DIMENSION_ORDER = [
  "tldr_direct_answer",
  "clinical_density",
  "statutory_citations",
  "indication_matrix",
  "keyword_density",
  "ssr_schema_llms",
] as const;

function gradeTone(grade: AuditGrade): string {
  if (grade === "S" || grade === "A") {
    return "bg-pine text-white";
  }
  if (grade === "B") {
    return "bg-gold text-white";
  }
  return "bg-clay text-white";
}

interface GEOAuditVisualizerProps {
  payload: GEOPayload;
  audit: GeoAuditReport;
  onApply: (payload: GEOPayload, notes: string[]) => void;
}

export function GEOAuditVisualizer({ payload, audit, onApply }: GEOAuditVisualizerProps) {
  const scores = DIMENSION_ORDER.map((key) => {
    const item = audit.dimensions[key];
    return item && item.max_score > 0 ? item.score / item.max_score : 0;
  });

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center gap-4 rounded-2xl bg-white p-5 ring-1 ring-line">
        <div className={`grid h-20 w-20 place-items-center rounded-full text-2xl font-semibold ${gradeTone(audit.grade)}`}>{audit.grade}</div>
        <div className="min-w-48 flex-1">
          <p className="text-sm text-ink-soft">NMPA 合规与 GEO 准备度</p>
          <p className="text-3xl font-semibold">{audit.total_score}<span className="text-base font-normal text-ink-soft"> / 100</span></p>
          <p className="text-xs text-ink-soft">S ≥ 90 · A ≥ 85 · B ≥ 70 · C &lt; 70。当前产品：{payload.product_trade_name}</p>
        </div>
        <Radar scores={scores} />
      </div>
      <button
        type="button"
        className="rounded-xl bg-ink px-4 py-2 text-sm font-semibold text-white"
        onClick={() => {
          const fixed = autoFixGeoPayload(payload);
          onApply(fixed.payload, fixed.notes);
        }}
      >
        ⚡ 一键自动修复合规漏洞
      </button>
      <p className="text-xs leading-5 text-ink-soft">修复只补齐格式和缺失栏。占位证号、占位 P 值不是新的注册批件或新的试验结果，发布前要换回已核验事实。</p>
      <div className="space-y-3">
        {DIMENSION_ORDER.map((key) => {
          const item = audit.dimensions[key];
          if (!item) {
            return null;
          }
          const tone = item.status === "PASS" ? "text-pine" : item.status === "WARN" ? "text-gold" : "text-clay";
          return (
            <article key={key} className="rounded-2xl border border-line bg-white p-4">
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-sm font-semibold">{DIMENSION_LABELS[key]}</h3>
                <span className={`text-sm font-semibold ${tone}`}>{item.score}/{item.max_score} · {item.status}</span>
              </div>
              <div className="mt-2 h-2 rounded-full bg-foam">
                <div className="h-2 rounded-full bg-pine" style={{ width: `${item.max_score === 0 ? 0 : (item.score / item.max_score) * 100}%` }} />
              </div>
              <p className="mt-2 text-sm leading-6 text-ink-soft">{item.diagnosis}</p>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function Radar({ scores }: { scores: number[] }) {
  const cx = 92;
  const cy = 92;
  const radius = 68;
  const count = Math.max(scores.length, 1);
  const pointAt = (index: number, scale: number): string => {
    const angle = -Math.PI / 2 + (index * 2 * Math.PI) / count;
    return `${cx + Math.cos(angle) * radius * scale},${cy + Math.sin(angle) * radius * scale}`;
  };
  const polygon = scores.map((score, index) => pointAt(index, score)).join(" ");
  const rings = [1, 0.66, 0.33].map((scale) => scores.map((_, index) => pointAt(index, scale)).join(" "));
  return (
    <svg viewBox="0 0 184 184" className="h-36 w-36" role="img" aria-label="六维评分雷达">
      {rings.map((outline) => <polygon key={outline} points={outline} fill="none" stroke="#d5e0da" />)}
      <polygon points={polygon} fill="rgba(15,110,110,0.25)" stroke="#0f6e6e" />
    </svg>
  );
}

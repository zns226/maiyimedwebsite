import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ENGINE_WEIGHTS, keywordDensity, scoreEngines } from "../aeoScore";
import { evaluateNapLock } from "../napLock";
import type { GEOPayload, GeoAuditReport } from "../types";

interface AEOPerformanceTabProps {
  ready: GEOPayload;
  audit: GeoAuditReport;
}

export function AEOPerformanceTab({ ready, audit }: AEOPerformanceTabProps) {
  const nap = evaluateNapLock(ready);
  const activeEngine = ready.target_engine ?? "DeepSeek";
  const density = keywordDensity(ready);
  const engineBars = scoreEngines(ready, audit).map((engine) => ({
    name: engine.label,
    score: engine.score,
  }));
  engineBars.push({ name: "Perplexity", score: Math.max(0, Math.min(100, Math.round(audit.total_score * 0.9))) });

  const radar = [
    { dim: "TL;DR", value: ((audit.dimensions.tldr_direct_answer?.score ?? 0) / 15) * 100 },
    { dim: "统计", value: ((audit.dimensions.clinical_density?.score ?? 0) / 20) * 100 },
    { dim: "引语", value: ((audit.dimensions.statutory_citations?.score ?? 0) / 20) * 100 },
    { dim: "矩阵", value: ((audit.dimensions.indication_matrix?.score ?? 0) / 20) * 100 },
    { dim: "密度", value: ((audit.dimensions.keyword_density?.score ?? 0) / 10) * 100 },
    { dim: "SSR", value: ((audit.dimensions.ssr_schema_llms?.score ?? 0) / 15) * 100 },
  ];

  const som = [
    { week: "W1", som: 12, zeroClick: 18 },
    { week: "W2", som: 19, zeroClick: 24 },
    { week: "W3", som: 27, zeroClick: 33 },
    { week: "W4", som: Math.min(48, Math.round(audit.total_score / 2.2)), zeroClick: Math.min(55, Math.round(audit.total_score / 1.9)) },
  ];

  return (
    <section className="space-y-4">
      <article className="rounded-2xl border border-line bg-white p-5">
        <h2 className="text-lg font-semibold">AEO / SEO Performance</h2>
        <p className="mt-2 text-sm text-ink-soft">
          目标引擎 {ENGINE_WEIGHTS[activeEngine].label}：{ENGINE_WEIGHTS[activeEngine].focus}。关键词密度 {density}%（建议 2.0%~5.0%）。NAP {nap.locked ? "LOCKED" : "VIOLATION"}。
        </p>
      </article>

      <div className="grid gap-4 lg:grid-cols-2">
        <article className="rounded-2xl border border-line bg-white p-4">
          <h3 className="text-sm font-semibold">六维算子雷达</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radar}>
                <PolarGrid />
                <PolarAngleAxis dataKey="dim" />
                <Radar dataKey="value" stroke="#0f6e6e" fill="#0f6e6e" fillOpacity={0.3} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </article>
        <article className="rounded-2xl border border-line bg-white p-4">
          <h3 className="text-sm font-semibold">引擎采信预测</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={engineBars}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 100]} />
                <Tooltip />
                <Bar dataKey="score" fill="#0c3f45" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </article>
      </div>

      <article className="rounded-2xl border border-line bg-white p-4">
        <h3 className="text-sm font-semibold">4 周 SoM / 零点击引证率（示意）</h3>
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={som}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="week" />
              <YAxis />
              <Tooltip />
              <Area type="monotone" dataKey="som" stroke="#0f6e6e" fill="#e7f0ec" name="Share of Model" />
              <Area type="monotone" dataKey="zeroClick" stroke="#8a6232" fill="#f5ebe0" name="零点击引证" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </article>
    </section>
  );
}

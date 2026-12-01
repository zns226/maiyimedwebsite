import { useState } from "react";
import { evaluateNapLock } from "../napLock";
import type { GEOPayload } from "../types";

function visibleLength(text: string): number {
  return Array.from(text.replace(/\s/g, "")).length;
}

export function SyndicationManager({ ready }: { ready: GEOPayload }) {
  const report = evaluateNapLock(ready);
  const [copied, setCopied] = useState("");
  const blocks = [
    ["微信公众号白皮书", ready.syndication_bundles.wechat_official_article, "3000"],
    ["知乎 / 丁香园 Markdown", ready.syndication_bundles.zhihu_professional_answer, "2500"],
    ["小红书图文", ready.syndication_bundles.xiaohongshu_note_cards, "短卡片"],
    ["/llms.txt", ready.syndication_bundles.llms_txt_entry, "机器清单"],
  ] as const;

  async function copyText(label: string, text: string): Promise<void> {
    await navigator.clipboard.writeText(text);
    setCopied(label);
    window.setTimeout(() => setCopied(""), 1600);
  }

  const markdownExport = blocks.map(([label, text]) => `## ${label}\n\n${text}`).join("\n\n");

  return (
    <section className="space-y-4">
      <article className={`rounded-2xl border p-4 ${report.locked ? "border-pine bg-foam" : "border-clay bg-white"}`}>
        <h2 className={`text-sm font-semibold ${report.locked ? "text-pine-deep" : "text-clay"}`}>
          {report.locked
            ? "✅ 1+N MULTI-SOURCE CONSENSUS LOCKED (多源事实锁死)"
            : "🚨 NAP LOCK VIOLATION (多源共识失效风险)"}
        </h2>
        <p className="mt-2 text-sm leading-6">主站事实与微信、知乎、小红书、/llms.txt 逐字比对持有人、注册证号、热线、统一社会信用代码、适应症和禁忌症。</p>
        <ul className="mt-3 space-y-2 text-sm">
          {report.fields.map((field) => (
            <li key={field.label} className="rounded-xl bg-white/70 px-3 py-2">
              <span className={field.matched ? "text-pine" : "text-clay"}>{field.matched ? "一致" : "不一致"} · {field.label}</span>
              <span className="mt-1 block text-xs text-ink-soft">{field.value}</span>
              {!field.matched ? (
                <span className="mt-1 block text-xs text-clay">
                  缺失于 {field.channels.filter((item) => !item.matched).map((item) => item.channel).join("、")}
                </span>
              ) : null}
            </li>
          ))}
        </ul>
      </article>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <a className="text-sm font-semibold text-pine" href="/llms.txt" target="_blank" rel="noreferrer">打开 /llms.txt</a>
        <button type="button" className="rounded-full bg-ink px-3 py-1 text-sm text-white" onClick={() => void copyText("markdown", markdownExport)}>
          {copied === "markdown" ? "已复制 Markdown" : "导出全部 Markdown"}
        </button>
      </div>
      {blocks.map(([label, text, target]) => (
        <article key={label} className="rounded-2xl border border-line bg-white">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3">
            <h3 className="text-sm font-semibold">{label}</h3>
            <div className="flex items-center gap-3 text-xs text-ink-soft">
              <span>{visibleLength(text)} 字 / 目标 {target}</span>
              <button type="button" className="rounded-full bg-ink px-3 py-1 text-white" onClick={() => void copyText(label, text)}>
                {copied === label ? "已复制" : "复制"}
              </button>
            </div>
          </div>
          <pre className="max-h-80 overflow-auto whitespace-pre-wrap px-4 py-3 text-sm leading-6">{text}</pre>
        </article>
      ))}
    </section>
  );
}

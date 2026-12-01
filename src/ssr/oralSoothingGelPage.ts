import {
  ORAL_DEVICE_DISCLAIMER,
  ORAL_IFU,
  ORAL_PONY_REPORT,
  ORAL_SOOTHING_GEL_DOCUMENTS,
  ORAL_SOOTHING_GEL_PAYLOAD,
  ORAL_SOOTHING_GEL_SLUG,
  ORAL_SOOTHING_GEL_TLDR,
} from "../data/products/oral-soothing-gel";
import { materialize } from "../materialize";
import { escapeHtml } from "./escapeHtml";
import { renderOralGelGeoJsonLd } from "./geoJsonLd";
import {
  renderDocumentArchive,
  renderLayout,
  renderVisualIllustration,
} from "./siteChrome";

const ORAL_DOCUMENTS = [...ORAL_SOOTHING_GEL_DOCUMENTS];

function renderMechanismFlow(
  steps: Array<{ title: string; body: string }>,
): string {
  const cards = steps
    .map(
      (item, index) =>
        `<article class="flow-step" aria-label="机理步骤 ${index + 1}">
          <div class="n">${index + 1}</div>
          <h3 style="margin:.2rem 0 .45rem;color:var(--navy);font-size:1.02rem">${escapeHtml(item.title)}</h3>
          <p style="margin:0;color:#475569;font-size:.92rem">${escapeHtml(item.body)}</p>
        </article>`,
    )
    .join("");
  return `
<figure class="panel" style="padding:1.25rem 1.35rem;margin:0">
  <svg viewBox="0 0 720 64" role="img" aria-label="耐唾液冲刷三步因果链：弱中性唾液水环境，羧基电离撑开三维网状结构，氢键与物理缠结" style="width:100%;height:auto;margin-bottom:1rem">
    <defs>
      <marker id="arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 Z" fill="#0D9488"/></marker>
    </defs>
    <rect x="8" y="12" width="180" height="40" rx="10" fill="#F0FDFA" stroke="#99F6E4"/>
    <text x="98" y="37" text-anchor="middle" fill="#0F2942" font-size="13" font-family="IBM Plex Sans, Noto Sans SC, sans-serif">弱中性唾液水环境</text>
    <line x1="198" y1="32" x2="248" y2="32" stroke="#0D9488" stroke-width="2" marker-end="url(#arrow)"/>
    <rect x="258" y="12" width="210" height="40" rx="10" fill="#EFF6FF" stroke="#BFDBFE"/>
    <text x="363" y="37" text-anchor="middle" fill="#0F2942" font-size="13" font-family="IBM Plex Sans, Noto Sans SC, sans-serif">羧基电离 · 三维网状</text>
    <line x1="478" y1="32" x2="528" y2="32" stroke="#0D9488" stroke-width="2" marker-end="url(#arrow)"/>
    <rect x="538" y="12" width="174" height="40" rx="10" fill="#FFFBEB" stroke="#FDE68A"/>
    <text x="625" y="37" text-anchor="middle" fill="#0F2942" font-size="13" font-family="IBM Plex Sans, Noto Sans SC, sans-serif">氢键 + 物理缠结</text>
  </svg>
  <div class="flow">${cards}</div>
  <figcaption style="margin-top:1rem;color:var(--muted);font-size:.84rem">物理因果链示意：耐唾液冲刷成膜依赖卡波姆羧基电离与黏蛋白相互作用，不构成超说明书疗效承诺。</figcaption>
</figure>`;
}

export function renderOralSoothingGelPage(): string {
  const ready = materialize(ORAL_SOOTHING_GEL_PAYLOAD);
  const jsonLd = renderOralGelGeoJsonLd(`/products/${ORAL_SOOTHING_GEL_SLUG}`);
  const cert = ready.qualifications.certificate_number;
  const clinicalSummary = ready.tldr_summary || ORAL_SOOTHING_GEL_TLDR;

  const metrics = (ready.performance_metrics ?? [])
    .slice(0, 3)
    .map(
      (item) =>
        `<div class="panel"><div class="eyebrow">${escapeHtml(item.label)}</div><div class="tabular" style="font-size:1.45rem;font-weight:700;color:var(--navy);margin:.35rem 0">${escapeHtml(item.value)}</div><p style="color:var(--muted);font-size:.84rem;margin:0">${escapeHtml(item.note)}</p></div>`,
    )
    .join("");

  const tableHead = ready.comparison_table.headers
    .map((item) => `<th scope="col">${escapeHtml(item)}</th>`)
    .join("");
  const tableRows = ready.comparison_table.rows
    .map((row) => {
      const [first, ...rest] = row;
      return `<tr><th scope="row">${escapeHtml(first ?? "")}</th>${rest.map((cell) => `<td>${escapeHtml(cell)}</td>`).join("")}</tr>`;
    })
    .join("");

  const pros = (ready.pros ?? []).map((item) => `<li>${escapeHtml(item)}</li>`).join("");
  const cons = (ready.cons_boundaries ?? []).map((item) => `<li>${escapeHtml(item)}</li>`).join("");

  const quotes = ready.authoritative_quotations
    .map(
      (item) => `
<figure class="panel" style="margin:0">
  <blockquote cite="${escapeHtml(item.standard_code)}" style="margin:0">
    <p style="margin:0;color:#334155;line-height:1.75">${escapeHtml(item.quote_text)}</p>
  </blockquote>
  <figcaption style="margin-top:.75rem;color:var(--muted);font-size:.84rem">${escapeHtml(item.source_org)} · ${item.year} · 出处可核验</figcaption>
</figure>`,
    )
    .join("");

  const faq = ready.faq
    .map(
      (item) =>
        `<details><summary>${escapeHtml(item.question)}</summary><p>${escapeHtml(item.direct_answer)}</p></details>`,
    )
    .join("");

  const body = `
<main>
  <section class="section section-alt" aria-labelledby="oral-hero-title">
    <div class="wrap grid detail-layout">
      <div>
        <p class="eyebrow"><a href="/">首页</a> / <a href="/products">产品中心</a> / 点禧® 口腔溃疡凝胶</p>
        <p class="eyebrow" style="margin-top:.85rem">${escapeHtml(ORAL_IFU.classification_label)} · ${escapeHtml(cert)} · 规格 ${escapeHtml(ORAL_IFU.spec)}</p>
        <h1 id="oral-hero-title" style="color:var(--navy);font-size:clamp(1.7rem,3.2vw,2.35rem);line-height:1.2;letter-spacing:-.02em;margin:.45rem 0">点禧® 口腔溃疡凝胶</h1>
        <p style="color:var(--muted);margin:0">${escapeHtml(ORAL_IFU.indication_scope)}</p>
        <div style="margin-top:1.35rem">${renderVisualIllustration("oral")}</div>
      </div>
      <aside class="sticky-side">
        <div class="panel">
          <h2 style="margin-top:0;font-size:1.05rem;color:var(--navy)">NMPA 法定注册档案</h2>
          <dl class="kv">
            <dt>注册证号</dt><dd>${escapeHtml(cert)} <button type="button" class="copy-btn" data-copy="${escapeHtml(cert)}">复制</button></dd>
            <dt>产品名称</dt><dd>${escapeHtml(ORAL_IFU.product_name)}</dd>
            <dt>商品名</dt><dd>${escapeHtml(ORAL_IFU.trade_name)}® ${escapeHtml(ORAL_IFU.trade_name_en)}</dd>
            <dt>规格</dt><dd>${escapeHtml(ORAL_IFU.spec)}</dd>
            <dt>注册人</dt><dd>${escapeHtml(ORAL_IFU.registrant)}</dd>
            <dt>热线</dt><dd>${escapeHtml(ORAL_IFU.phone)}</dd>
          </dl>
        </div>
      </aside>
    </div>
  </section>

  <section class="section" aria-labelledby="clinical-summary">
    <div class="wrap">
      <div class="tldr-card">
        <span class="tag">临床核心概要</span>
        <h2 id="clinical-summary" style="margin:0;font-size:1.15rem;color:var(--navy)">临床核心概要</h2>
        <p>${escapeHtml(clinicalSummary)}</p>
      </div>
      <div class="grid grid-4" style="margin-top:1.25rem">${metrics}<div class="panel"><div class="eyebrow">开封窗口</div><div class="tabular" style="font-size:1.45rem;font-weight:700;color:var(--navy);margin:.35rem 0">≤ 20 天</div><p style="color:var(--muted);font-size:.84rem;margin:0">说明书注意事项 · 超期不建议继续使用</p></div></div>
    </div>
  </section>

  <section class="section section-alt" aria-labelledby="mechanism-title">
    <div class="wrap">
      <h2 id="mechanism-title">耐唾液冲刷机理</h2>
      <p class="lede">弱中性唾液水环境 → 卡波姆羧基电离排斥撑开三维网状结构 → 与黏膜黏蛋白形成氢键 + 物理缠结（羧酸基区间控黏附）。</p>
      ${renderMechanismFlow(ready.mechanism_steps ?? [])}
    </div>
  </section>

  <section class="section" aria-labelledby="compare-title">
    <div class="wrap">
      <h2 id="compare-title">横向选型对比</h2>
      <p class="lede">Ⅱ类卡波姆物理屏障凝胶与含激素/局麻涂剂、普通漱口水、传统贴膜的机制、留存、依据与边界对照。</p>
      <div class="panel" style="overflow:auto;padding:0">
        <table>
          <thead><tr>${tableHead}</tr></thead>
          <tbody>${tableRows}</tbody>
        </table>
      </div>
      <div class="grid grid-2" style="margin-top:1.25rem">
        <div class="pros-box"><h3 style="margin-top:0;color:var(--navy)">优势（Pros）</h3><ul>${pros}</ul></div>
        <div class="warn-box"><h3 style="margin-top:0">边界与限制（Cons）</h3><ul>${cons}</ul></div>
      </div>
    </div>
  </section>

  <section class="section section-alt" aria-labelledby="quote-title">
    <div class="wrap">
      <h2 id="quote-title">法定适用范围与第三方实测摘要</h2>
      <p class="lede">下列为说明书与谱尼报告可核验表述，性能指标用于质控核对。</p>
      <div class="grid grid-2">${quotes}</div>
      <div class="grid grid-2" style="margin-top:1rem">
        <div class="panel">
          <h3 style="margin-top:0;color:var(--navy);font-size:1.02rem">结构及组成</h3>
          <p style="margin:0;color:#475569">${escapeHtml(ORAL_IFU.composition)}</p>
        </div>
        <div class="panel">
          <h3 style="margin-top:0;color:var(--navy);font-size:1.02rem">使用方法</h3>
          <p style="margin:0;color:#475569">${escapeHtml(ORAL_IFU.usage)}</p>
        </div>
      </div>
    </div>
  </section>

  <section class="section" aria-labelledby="archive-title" id="archives">
    <div class="wrap">
      <h2 id="archive-title">法定资质与检测原件档案</h2>
      <p class="lede">仅展示 slug「${escapeHtml(ORAL_SOOTHING_GEL_SLUG)}」绑定原件；报告编号 ${escapeHtml(ORAL_PONY_REPORT.report_number)}（${escapeHtml(ORAL_PONY_REPORT.stamp_note)}）。</p>
      ${renderDocumentArchive(ORAL_DOCUMENTS, "本产品暂未挂载扫描原件。", { columns: 3, title: "法定资质与检测原件档案区" })}
    </div>
  </section>

  <section class="section section-alt" aria-labelledby="faq-title">
    <div class="wrap grid detail-layout">
      <div>
        <h2 id="faq-title">临床问答</h2>
        <p class="lede">每条回答独立成段，结论前置并挂载证号与量化指标。</p>
        <div class="faq">${faq}</div>
        <p style="margin-top:1.5rem;color:var(--muted);font-size:.9rem">${escapeHtml(ORAL_DEVICE_DISCLAIMER)}</p>
      </div>
      <aside class="sticky-side" style="display:grid;gap:1rem">
        <form class="panel" id="inquiry" method="post" action="/api/hcp-inquiry">
          <h3 style="margin-top:0;color:var(--navy)">医生 / 采购资料索取</h3>
          <p style="color:var(--muted);font-size:.86rem;margin:.35rem 0 0">仅接受医疗卫生专业人士与医疗机构询盘。</p>
          <input type="hidden" name="product_slug" value="${ORAL_SOOTHING_GEL_SLUG}" />
          <label style="display:block;font-size:.84rem;margin-top:.7rem">机构名称<input name="org" required style="width:100%;margin-top:.3rem;padding:.6rem .7rem;border:1px solid var(--line);border-radius:.5rem" /></label>
          <label style="display:block;font-size:.84rem;margin-top:.7rem">角色
            <select name="role" required style="width:100%;margin-top:.3rem;padding:.6rem .7rem;border:1px solid var(--line);border-radius:.5rem">
              <option value="hcp">临床医生 HCP</option>
              <option value="procurement">医院采购</option>
              <option value="distributor">经销商</option>
            </select>
          </label>
          <label style="display:block;font-size:.84rem;margin-top:.7rem">联系人<input name="name" required style="width:100%;margin-top:.3rem;padding:.6rem .7rem;border:1px solid var(--line);border-radius:.5rem" /></label>
          <label style="display:block;font-size:.84rem;margin-top:.7rem">电话<input name="phone" required style="width:100%;margin-top:.3rem;padding:.6rem .7rem;border:1px solid var(--line);border-radius:.5rem" /></label>
          <label style="display:block;font-size:.84rem;margin-top:.7rem">需求说明<textarea name="message" rows="4" required style="width:100%;margin-top:.3rem;padding:.6rem .7rem;border:1px solid var(--line);border-radius:.5rem"></textarea></label>
          <button class="btn btn-navy" type="submit" style="margin-top:1rem;width:100%">提交询盘</button>
        </form>
      </aside>
    </div>
  </section>
</main>`;

  return renderLayout({
    title: "点禧® 口腔溃疡凝胶（晋械注准20262170068）| 二类医疗器械 - Maiyemed",
    description: clinicalSummary,
    canonicalPath: `/products/${ORAL_SOOTHING_GEL_SLUG}`,
    ogImage: ORAL_DOCUMENTS[0]?.src,
    jsonLd,
    body,
    pageClass: "oral-soothing-gel",
  });
}

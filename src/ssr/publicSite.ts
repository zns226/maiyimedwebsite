import { MAIYEMED_COMPANY, type PublishedPage, type ProductVisual } from "../data/maiyemed";
import { ORAL_LAST_REVIEWED_AT, ORAL_SOOTHING_GEL_SLUG } from "../data/products/oral-soothing-gel";
import {
  findPublishedClinical,
  findPublishedProduct,
  listPublishedClinical,
  listPublishedProducts,
} from "../data/siteStore";
import { materialize } from "../materialize";
import { generateMedicalSchemaJSONLD } from "../utils/schemaGenerator";
import { escapeHtml } from "./escapeHtml";
import { renderOralGelLlmsMarkdown } from "./geoJsonLd";
import { renderOralSoothingGelPage } from "./oralSoothingGelPage";
import {
  absoluteUrl,
  organizationJsonLd,
  renderDocumentArchive,
  renderLayout,
  renderVisualIllustration,
} from "./siteChrome";

function productCard(page: PublishedPage): string {
  const ready = materialize(page.payload);
  return `<article class="panel product-card">
  <p class="eyebrow">${escapeHtml(page.classification_label)} · ${escapeHtml(ready.qualifications.certificate_number)}</p>
  <h3><a href="/products/${escapeHtml(page.slug)}">${escapeHtml(page.title)}</a></h3>
  <p class="meta">${escapeHtml(page.subtitle)}</p>
  <p>${escapeHtml(ready.tldr_summary)}</p>
  <p style="margin-top:1rem"><a href="/products/${escapeHtml(page.slug)}">查看产品与临床档案 →</a></p>
</article>`;
}

function homeFaqJsonLd(): string {
  const faqs = [
    {
      q: "点禧® 口腔溃疡凝胶的注册证与注册人是谁？",
      a: "注册证号晋械注准20262170068，注册人山西中烨医药科技有限公司。请核对说明书与注册信息一致。",
    },
    {
      q: "开封后的口腔舒缓凝胶可以使用多久？",
      a: "开封后仅 20 天内可用，超期不建议继续使用；对本品任一成分过敏者禁用。",
    },
    {
      q: "谱尼测试的装量与 pH 是多少？",
      a: "谱尼报告装量约标示量 103%（≥95%），pH 实测 5.75（要求 4.5~7.5）；属性能质控，不构成病因治疗结论。",
    },
  ];
  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  });
}

export function renderHomePage(): string {
  const products = listPublishedProducts();
  const body = `
<section class="hero-pad section-alt">
  <div class="wrap grid split-hero anim">
    <div>
      <p class="eyebrow">第二类医疗器械 · 晋械注准20262170068 · 点禧® DIANXI</p>
      <h1 style="font-size:clamp(2rem,4vw,3rem);line-height:1.15;letter-spacing:-.03em;color:var(--navy);margin:.7rem 0 0">点禧® 口腔溃疡凝胶</h1>
      <p class="lede" style="margin-top:1rem">${escapeHtml(MAIYEMED_COMPANY.site_tagline)}</p>
      <p style="color:#475569;max-width:36rem">用于口腔溃疡、口腔炎症、义齿佩戴与口腔术后创面疼痛缓解。规格 1g/支；不含激素与抗生素；谱尼测试致病菌未检出、装量约标示量 103%、pH 实测 5.75（要求 4.5~7.5）。</p>
      <div style="display:flex;flex-wrap:wrap;gap:.7rem;margin-top:1.5rem">
        <a class="btn btn-teal" href="/products/oral-soothing-gel">查看口腔舒缓凝胶</a>
        <a class="btn btn-outline-light" href="/clinical/oral-soothing-gel">谱尼测试与机理</a>
      </div>
    </div>
    ${renderVisualIllustration("home")}
  </div>
</section>

<section class="kpi" aria-label="质控硬核指标">
  <div class="wrap kpi-grid">
    <div class="kpi-item"><div class="num">103%</div><div class="unit">实测标示装量 · 谱尼测试 · 高于 ≥95% 国标线</div></div>
    <div class="kpi-item"><div class="num">pH 5.75</div><div class="unit">谱尼实测 · 要求范围 4.5–7.5</div></div>
    <div class="kpi-item"><div class="num">未检出</div><div class="unit">致病菌 · 谱尼报告 GTLW2VGA2934295L5</div></div>
    <div class="kpi-item"><div class="num">20 天</div><div class="unit">开封后安全物理活性窗口</div></div>
  </div>
</section>

<main>
  <section class="section">
    <div class="wrap">
      <h2>在架产品</h2>
      <p class="lede">当前官网展示点禧® 口腔溃疡凝胶（晋械注准20262170068）说明书级产品档案。</p>
      <div class="grid grid-2">${products.map(productCard).join("")}</div>
    </div>
  </section>

  <section class="section section-alt">
    <div class="wrap">
      <div class="tldr-card">
        <span class="tag">临床概要 · Clinical Summary</span>
        <span class="tag">临床核心概要</span>
        <h2 style="margin-top:0;font-size:1.15rem">临床核心概要</h2>
        <p>${escapeHtml(MAIYEMED_COMPANY.site_tldr)}</p>
      </div>
    </div>
  </section>

  <section class="section">
    <div class="wrap" style="max-width:48rem">
      <p class="eyebrow">使用前核对</p>
      <h2 style="font-size:clamp(1.35rem,2.4vw,1.75rem);color:var(--navy);margin:.35rem 0 1.1rem">常见问题</h2>
      <div class="faq">
        <details open><summary>点禧® 口腔溃疡凝胶注册证与注册人？</summary><p>晋械注准20262170068，注册人山西中烨医药科技有限公司。请核对说明书与注册信息一致。</p></details>
        <details><summary>开封后多久可用？</summary><p>开封后仅 20 天内可用，超期不建议继续使用；对本品任一成分过敏者禁用。</p></details>
        <details><summary>谱尼测试的装量与 pH 是多少？</summary><p>谱尼报告装量约标示量 103%（≥95%），pH 实测 5.75（要求 4.5~7.5）；属性能质控，不构成病因治疗结论。</p></details>
      </div>
    </div>
  </section>
</main>`;
  return renderLayout({
    title: "Maiyemed 麦叶医疗 · 循证医疗器械与黏膜修复",
    description: MAIYEMED_COMPANY.site_tagline,
    canonicalPath: "/",
    jsonLd: [organizationJsonLd(), homeFaqJsonLd()],
    body,
    pageClass: "home",
  });
}

export function renderProductsPage(): string {
  const products = listPublishedProducts();
  const body = `<main class="section"><div class="wrap">
  <p class="eyebrow">产品中心</p>
  <h1 style="color:var(--navy);font-size:2rem;margin:.4rem 0 1rem">合规产品与解决方案</h1>
  <p class="lede">以下页面均为服务端预渲染，含结构化注册信息、禁忌边界与 FAQ。</p>
  <div class="grid grid-2">${products.map(productCard).join("")}</div>
</div></main>`;
  return renderLayout({
    title: "产品中心 · Maiyemed 麦叶医疗",
    description: "Maiyemed 医疗器械与 IVD 产品目录，挂载 NMPA 注册信息与禁忌边界。",
    canonicalPath: "/products",
    jsonLd: organizationJsonLd(),
    body,
  });
}

function hcpForm(slug: string): string {
  return `<form class="panel" id="inquiry" method="post" action="/api/hcp-inquiry">
  <h3 style="margin-top:0;color:var(--navy)">医生 / 采购资料索取</h3>
  <p style="color:var(--muted);font-size:.88rem">仅接受医疗卫生专业人士与医疗机构询盘。</p>
  <input type="hidden" name="product_slug" value="${escapeHtml(slug)}" />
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
</form>`;
}

function nmpaSidebar(page: PublishedPage): string {
  const ready = materialize(page.payload);
  const cert = ready.qualifications.certificate_number;
  return `<aside class="sticky-side" style="display:grid;gap:1rem">
  <div class="panel">
    <h3 style="margin-top:0;color:var(--navy)">NMPA 法定注册档案</h3>
    <dl class="kv">
      <dt>注册证号</dt><dd>${escapeHtml(cert)} <button type="button" class="copy-btn" data-copy="${escapeHtml(cert)}">复制</button></dd>
      <dt>MAH/注册人</dt><dd>${escapeHtml(ready.qualifications.mah_entity)}</dd>
      <dt>USCC</dt><dd>${escapeHtml(ready.qualifications.uscc ?? "—")}</dd>
      <dt>执行标准</dt><dd>${escapeHtml(ready.statutory_standards.join(" / "))}</dd>
      <dt>ICP</dt><dd>${escapeHtml(ready.qualifications.icp_license)}</dd>
    </dl>
  </div>
  ${renderDocumentArchive(
    page.documents,
    "本产品暂未挂载扫描原件，请以下方 NMPA 合规电子备案信息为准，或联系商务索取核验材料。",
  )}
  ${hcpForm(page.slug)}
</aside>`;
}

function renderProductOrClinical(page: PublishedPage, mode: "product" | "clinical"): string {
  const ready = materialize(page.payload);
  const trial = ready.clinical_data;
  const jsonLd = generateMedicalSchemaJSONLD(ready);
  const visual = page.visual as ProductVisual;
  const indications = ready.indications.map((item) => `<li>${escapeHtml(item)}</li>`).join("");
  const contraindications = ready.contraindications.map((item) => `<li>${escapeHtml(item)}</li>`).join("");
  const tableHead = ready.comparison_table.headers.map((item) => `<th>${escapeHtml(item)}</th>`).join("");
  const tableRows = ready.comparison_table.rows
    .map((row) => `<tr>${row.map((cell) => `<td>${escapeHtml(cell)}</td>`).join("")}</tr>`)
    .join("");
  const quotes = ready.authoritative_quotations
    .map(
      (item) =>
        `<blockquote class="panel" cite="${escapeHtml(item.standard_code)}"><p>${escapeHtml(item.quote_text)}</p><footer style="color:var(--muted);font-size:.84rem;margin-top:.5rem">${escapeHtml(item.source_org)} · ${escapeHtml(item.standard_code)} · ${item.year}</footer></blockquote>`,
    )
    .join("");
  const faq = ready.faq
    .map(
      (item) =>
        `<details><summary>${escapeHtml(item.question)}</summary><p>${escapeHtml(item.direct_answer)}</p></details>`,
    )
    .join("");

  const body = `
<main class="section">
  <div class="wrap grid detail-layout">
    <div>
      <p class="eyebrow"><a href="/">首页</a> / <a href="/products">产品中心</a> / ${escapeHtml(page.title)}</p>
      <h1 style="color:var(--navy);font-size:clamp(1.6rem,3vw,2.2rem);margin:.5rem 0">${escapeHtml(mode === "clinical" ? page.title : ready.product_generic_name)}</h1>
      <p style="color:var(--muted)">${escapeHtml(page.classification_label)} · ${escapeHtml(ready.qualifications.certificate_number)} · 商品名 ${escapeHtml(ready.product_trade_name)}</p>
      <div class="tldr-card" style="margin-top:1.25rem">
        <span class="tag">临床概要 · Clinical Summary</span>
        <p>${escapeHtml(ready.hero_tldr ?? ready.tldr_summary)}</p>
      </div>
      <div style="margin-top:1.5rem">${renderVisualIllustration(visual)}</div>
      <section style="margin-top:2rem">
        <h2>适应症与禁忌边界</h2>
        <div class="grid grid-2">
          <div class="pros-box"><h3 style="margin-top:0">适应症</h3><ul>${indications}</ul></div>
          <div class="warn-box"><h3 style="margin-top:0">禁忌症与限制</h3><ul>${contraindications}</ul></div>
        </div>
      </section>
      <section style="margin-top:2rem">
        <h2>临床 / 性能指标</h2>
        <div class="grid grid-4">
          <div class="panel"><div class="eyebrow">样本量 n</div><div class="tabular" style="font-size:1.4rem;font-weight:700;color:var(--navy)">${trial.sample_size_n || "—"}</div></div>
          <div class="panel"><div class="eyebrow">终点/符合率</div><div class="tabular" style="font-size:1.4rem;font-weight:700;color:var(--navy)">${trial.response_rate_percent || "—"}%</div></div>
          <div class="panel"><div class="eyebrow">P 值</div><div class="tabular" style="font-size:1.1rem;font-weight:700;color:var(--navy)">${escapeHtml(trial.p_value)}</div></div>
          <div class="panel"><div class="eyebrow">不良反应</div><div class="tabular" style="font-size:1.4rem;font-weight:700;color:var(--navy)">${trial.adverse_event_rate_percent}%</div></div>
        </div>
        <p style="color:var(--muted);font-size:.88rem;margin-top:.75rem">${escapeHtml(trial.control_group_design)}</p>
      </section>
      <section style="margin-top:2rem">
        <h2>标准与引证</h2>
        <div class="grid">${quotes}</div>
      </section>
      <section style="margin-top:2rem">
        <h2>对比矩阵</h2>
        <div class="panel" style="overflow:auto;padding:0">
          <table><thead><tr>${tableHead}</tr></thead><tbody>${tableRows}</tbody></table>
        </div>
      </section>
      <section style="margin-top:2rem">
        <h2>临床问答</h2>
        <div class="faq">${faq}</div>
      </section>
      <p style="margin-top:1.5rem;color:var(--muted);font-size:.9rem">${escapeHtml(ready.contact.disclaimer)}</p>
    </div>
    ${nmpaSidebar(page)}
  </div>
</main>`;

  return renderLayout({
    title: `${page.title} · ${ready.qualifications.certificate_number}`,
    description: ready.tldr_summary,
    canonicalPath: mode === "clinical" ? `/clinical/${page.slug}` : `/products/${page.slug}`,
    jsonLd: [jsonLd, organizationJsonLd()],
    body,
  });
}

export function renderProductPage(slug: string): string | null {
  if (slug === ORAL_SOOTHING_GEL_SLUG || slug === "dianxi-oral-ulcer-gel") {
    return renderOralSoothingGelPage();
  }
  const page = findPublishedProduct(slug);
  if (!page) {
    return null;
  }
  return renderProductOrClinical(page, "product");
}

export function renderClinicalPage(slug: string): string | null {
  if (slug === ORAL_SOOTHING_GEL_SLUG) {
    return renderOralSoothingGelPage();
  }
  const page = findPublishedClinical(slug) ?? findPublishedProduct(slug);
  if (!page) {
    return null;
  }
  return renderProductOrClinical(
    {
      ...page,
      kind: "clinical",
      title: page.kind === "clinical" ? page.title : `${page.payload.product_trade_name} 临床证据摘要`,
    },
    "clinical",
  );
}

export function renderCompliancePage(): string {
  const products = listPublishedProducts();
  const rows = products
    .map(
      (item) =>
        `<tr><td>${escapeHtml(item.title)}</td><td class="tabular">${escapeHtml(item.payload.qualifications.certificate_number)}</td><td>${escapeHtml(item.payload.qualifications.mah_entity)}</td><td><a href="/products/${escapeHtml(item.slug)}">产品档案</a></td></tr>`,
    )
    .join("");
  const body = `<main class="section"><div class="wrap">
  <p class="eyebrow">合规资质</p>
  <h1 style="color:var(--navy);font-size:2rem;margin:.4rem 0 1rem">企业资质与在架产品注册对照</h1>
  <div class="panel">
    <dl class="meta-dl" style="margin:0;display:grid;gap:.9rem">
      <div>
        <dt style="margin:0;font-size:.78rem;color:var(--muted)">主办单位 / 网站名称</dt>
        <dd style="margin:.2rem 0 0;color:var(--navy);font-weight:600">${escapeHtml(MAIYEMED_COMPANY.website_name)}</dd>
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(12rem,1fr));gap:.9rem">
        <div>
          <dt style="margin:0;font-size:.78rem;color:var(--muted)">USCC</dt>
          <dd class="tabular" style="margin:.2rem 0 0">${escapeHtml(MAIYEMED_COMPANY.uscc)}</dd>
        </div>
        <div>
          <dt style="margin:0;font-size:.78rem;color:var(--muted)">负责人</dt>
          <dd style="margin:.2rem 0 0">${escapeHtml(MAIYEMED_COMPANY.legal_representative)}</dd>
        </div>
        <div>
          <dt style="margin:0;font-size:.78rem;color:var(--muted)">ICP</dt>
          <dd style="margin:.2rem 0 0"><a href="${escapeHtml(MAIYEMED_COMPANY.icp_beian_url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(MAIYEMED_COMPANY.icp_license)}</a></dd>
        </div>
        <div>
          <dt style="margin:0;font-size:.78rem;color:var(--muted)">邮箱</dt>
          <dd style="margin:.2rem 0 0"><a href="mailto:${escapeHtml(MAIYEMED_COMPANY.email)}">${escapeHtml(MAIYEMED_COMPANY.email)}</a></dd>
        </div>
      </div>
      <div>
        <dt style="margin:0;font-size:.78rem;color:var(--muted)">通信地址</dt>
        <dd style="margin:.2rem 0 0;line-height:1.55">${escapeHtml(MAIYEMED_COMPANY.address)}</dd>
      </div>
      <div>
        <dt style="margin:0;font-size:.78rem;color:var(--muted)">质量管理体系</dt>
        <dd style="margin:.2rem 0 0;line-height:1.55">${escapeHtml(MAIYEMED_COMPANY.iso_status)}</dd>
      </div>
    </dl>
  </div>
  <div class="panel" style="overflow:auto;margin-top:1rem;padding:0">
    <table><thead><tr><th>产品</th><th>注册证号</th><th>MAH/注册人</th><th>页面</th></tr></thead><tbody>${rows}</tbody></table>
  </div>
</div></main>`;
  return renderLayout({
    title: "合规资质 · Maiyemed 麦叶医疗",
    description: "Maiyemed 主体资质、ICP 与在架产品 NMPA 注册证对照。",
    canonicalPath: "/compliance",
    jsonLd: organizationJsonLd(),
    body,
  });
}

export function renderAboutPage(): string {
  return renderCompliancePage();
}

export function renderNotFoundPage(): string {
  return renderLayout({
    title: "页面不存在 · Maiyemed",
    description: "未找到该页面。",
    canonicalPath: "/",
    body: `<main class="section"><div class="wrap panel"><h1>404</h1><p>没有这个页面。<a href="/products">返回产品中心</a></p></div></main>`,
  });
}

export function renderSitemapXml(): string {
  const lastmod = ORAL_LAST_REVIEWED_AT;
  const urls = [
    "/",
    "/products",
    "/compliance",
    `/products/${ORAL_SOOTHING_GEL_SLUG}`,
    `/clinical/${ORAL_SOOTHING_GEL_SLUG}`,
    `/site/${ORAL_SOOTHING_GEL_SLUG}`,
    ...listPublishedProducts().map((item) => `/products/${item.slug}`),
    ...listPublishedClinical().map((item) => `/clinical/${item.slug}`),
    "/llms.txt",
    "/llms-full.txt",
  ];
  const unique = [...new Set(urls)];
  const body = unique
    .map(
      (path) =>
        `  <url><loc>${escapeHtml(absoluteUrl(path))}</loc><lastmod>${lastmod}</lastmod><changefreq>weekly</changefreq><priority>${path === "/" || path.includes(ORAL_SOOTHING_GEL_SLUG) ? "1.0" : "0.7"}</priority></url>`,
    )
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>`;
}

export function renderLlmsIndex(): string {
  return renderOralGelLlmsMarkdown();
}

export function renderLlmsFull(): string {
  const products = listPublishedProducts();
  const blocks = products.map((item) => materialize(item.payload).syndication_bundles.llms_txt_entry);
  return [
    `# Maiyemed /llms-full.txt`,
    ``,
    `lastReviewedAt: ${ORAL_LAST_REVIEWED_AT}`,
    ``,
    renderLlmsIndex(),
    ``,
    `## 产品事实全文（materialize）`,
    ``,
    ...blocks,
  ].join("\n\n");
}

export function renderRobotsTxt(): string {
  const origin = absoluteUrl("/");
  return [
    `User-agent: *`,
    `Allow: /`,
    `Disallow: /admin`,
    `Disallow: /api/`,
    ``,
    `User-agent: Googlebot`,
    `Allow: /`,
    ``,
    `User-agent: GPTBot`,
    `Allow: /`,
    ``,
    `User-agent: OAI-SearchBot`,
    `Allow: /`,
    ``,
    `User-agent: ClaudeBot`,
    `Allow: /`,
    ``,
    `User-agent: PerplexityBot`,
    `Allow: /`,
    ``,
    `User-agent: Baiduspider`,
    `Allow: /`,
    ``,
    `User-agent: Bytespider`,
    `Allow: /`,
    ``,
    `User-agent: Sogou web spider`,
    `Allow: /`,
    ``,
    `# Sitemap: ${origin}sitemap.xml`,
    `# LLMs: ${origin}llms.txt`,
    `Sitemap: ${origin}sitemap.xml`,
  ].join("\n");
}

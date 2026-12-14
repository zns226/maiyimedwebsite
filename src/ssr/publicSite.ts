import {
  BLOG_TRACK_LABEL,
  findBlogPost,
  listBlogByTrack,
  listBlogPosts,
  searchBlogPosts,
  type BlogPost,
  type BlogTrack,
} from "../data/blog";
import {
  HOME_FAQS,
  HOME_PRIMARY_PRODUCT_PATH,
  HOME_SEO_DESCRIPTION,
  HOME_SEO_TITLE,
} from "../data/homeContent";
import { MAIYEMED_COMPANY, type PublishedPage, type ProductVisual } from "../data/maiyemed";
import { getProductBySlug } from "../data/products";
import {
  ORAL_IFU,
  ORAL_LAST_REVIEWED_AT,
  ORAL_PONY_REPORT,
  ORAL_SOOTHING_GEL_DOCUMENTS,
  ORAL_SOOTHING_GEL_SLUG,
} from "../data/products/oral-soothing-gel";
import {
  findPublishedClinical,
  findPublishedProduct,
  listPublishedClinical,
  listPublishedProducts,
} from "../data/siteStore";
import { materialize } from "../materialize";
import { generateMedicalSchemaJSONLD } from "../utils/schemaGenerator";
import { escapeHtml } from "./escapeHtml";
import { renderHomePageJsonLd, renderOralGelLlmsMarkdown } from "./geoJsonLd";
import { renderOralSoothingGelPage } from "./oralSoothingGelPage";
import {
  absoluteUrl,
  organizationJsonLd,
  renderDocumentArchive,
  renderLayout,
  renderVisualIllustration,
} from "./siteChrome";

function pickProductPhoto(page: PublishedPage): { src: string; alt: string } | null {
  const docs = page.documents ?? [];
  const scored = docs
    .filter((doc) => !doc.src.toLowerCase().endsWith(".pdf"))
    .map((doc) => {
      const key = `${doc.label} ${doc.src}`.toLowerCase();
      let score = 0;
      if (key.includes("packaging.jpg") || key.includes("packaging-box-front")) score += 50;
      if (key.includes("产品照片") || key.includes("包装标识")) score += 40;
      if (key.includes("packaging-box")) score += 30;
      if (key.includes("ifu") || key.includes("说明书") || key.includes("报告") || key.includes("公章")) score -= 40;
      return { doc, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score);
  const best = scored[0]?.doc;
  if (!best) return null;
  return {
    src: best.src,
    alt: best.alt?.trim() || `${page.title} 产品照片`,
  };
}

function productCard(page: PublishedPage, options?: { lightboxOnly?: boolean }): string {
  const ready = materialize(page.payload);
  const photo = pickProductPhoto(page);
  const lightboxOnly = options?.lightboxOnly ?? false;
  const media = photo
    ? lightboxOnly
      ? `<a class="product-card-media" href="${escapeHtml(photo.src)}" data-lightbox aria-label="${escapeHtml(page.title)} 产品照片预览">
    <img src="${escapeHtml(photo.src)}" alt="${escapeHtml(photo.alt)}" width="640" height="480" loading="lazy" />
  </a>`
      : `<a class="product-card-media" href="/products/${escapeHtml(page.slug)}" aria-label="${escapeHtml(page.title)} 产品照片">
    <img src="${escapeHtml(photo.src)}" alt="${escapeHtml(photo.alt)}" width="640" height="480" loading="lazy" />
  </a>`
    : "";
  return `<article class="panel product-card">
  ${media}
  <div class="product-card-body">
    <p class="eyebrow">${escapeHtml(page.classification_label)} · ${escapeHtml(ready.qualifications.certificate_number)}</p>
    <h3><a href="/products/${escapeHtml(page.slug)}">${escapeHtml(page.title)}</a></h3>
    <p class="meta">${escapeHtml(page.subtitle)}</p>
    <p>${escapeHtml(ready.tldr_summary)}</p>
    <p style="margin-top:1rem"><a href="/products/${escapeHtml(page.slug)}">查看${escapeHtml(ready.product_trade_name)}® ${escapeHtml(ready.product_generic_name)}产品档案 →</a></p>
  </div>
</article>`;
}

function homeProductMatrixCard(page: PublishedPage): string {
  const ssot = getProductBySlug(page.slug);
  const ready = materialize(ssot?.payload ?? page.payload);
  const docs = ssot?.documents ?? page.documents ?? [];
  const photo = pickProductPhoto({ ...page, documents: [...docs] });
  const trade = ready.product_trade_name;
  const generic = ready.product_generic_name;
  const indications = (ready.indications ?? []).slice(0, 4).map((item) => `<li>${escapeHtml(item)}</li>`).join("");
  const mechanism = (ready.mechanism_steps ?? [])
    .map((step) => step.title.replace(/^[①②③]\s*/, ""))
    .join(" → ");
  const boundaries = (ready.contraindications ?? []).slice(0, 2).map((item) => escapeHtml(item)).join("；");
  const media = photo
    ? `<a class="product-card-media" href="/products/${escapeHtml(page.slug)}" aria-label="进入${escapeHtml(trade)}® ${escapeHtml(generic)}产品档案">
    <img src="${escapeHtml(photo.src)}" alt="${escapeHtml(photo.alt)}" width="640" height="480" loading="lazy" />
  </a>`
    : "";
  const productIntro =
    page.slug === ORAL_SOOTHING_GEL_SLUG
      ? MAIYEMED_COMPANY.home_tldr
      : ready.tldr_summary || "";
  return `<article class="panel product-card" data-product-slug="${escapeHtml(page.slug)}">
  ${media}
  <div class="product-card-body">
    <p class="eyebrow">${escapeHtml(page.classification_label)} · <span class="tabular">${escapeHtml(ready.qualifications.certificate_number)}</span></p>
    <h3><a href="/products/${escapeHtml(page.slug)}">${escapeHtml(trade)}® ${escapeHtml(generic)}</a></h3>
    ${productIntro ? `<p style="margin:.55rem 0 .95rem;color:#334155;font-size:.95rem;line-height:1.7">${escapeHtml(productIntro)}</p>` : ""}
    <p class="meta">适用人群与场景</p>
    <ul style="margin:.35rem 0 .85rem;padding-left:1.1rem;color:#475569;font-size:.92rem">${indications}</ul>
    <p style="margin:0 0 .85rem;color:#334155;font-size:.92rem;line-height:1.65"><strong>物理成膜机理：</strong>${escapeHtml(mechanism || "卡波姆物理屏障成膜")}</p>
    <p class="boundary-note">安全边界：${boundaries || "请核对现行说明书禁忌与注意事项。"}</p>
    <p style="margin-top:1rem"><a href="/products/${escapeHtml(page.slug)}">查看${escapeHtml(trade)}® ${escapeHtml(generic)}完整档案 →</a></p>
  </div>
</article>`;
}

function renderHomeMechanism(steps: Array<{ title: string; body: string }>): string {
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
  <svg viewBox="0 0 720 64" role="img" aria-label="耐唾液冲刷三步：弱中性唾液水环境，羧基电离撑开三维网状结构，氢键与物理缠结" style="width:100%;height:auto;margin-bottom:1rem">
    <defs>
      <marker id="home-arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 Z" fill="#0D9488"/></marker>
    </defs>
    <rect x="8" y="12" width="180" height="40" rx="10" fill="#F0FDFA" stroke="#99F6E4"/>
    <text x="98" y="37" text-anchor="middle" fill="#0F2942" font-size="13" font-family="IBM Plex Sans, Noto Sans SC, sans-serif">弱中性唾液水环境</text>
    <line x1="198" y1="32" x2="248" y2="32" stroke="#0D9488" stroke-width="2" marker-end="url(#home-arrow)"/>
    <rect x="258" y="12" width="210" height="40" rx="10" fill="#EFF6FF" stroke="#BFDBFE"/>
    <text x="363" y="37" text-anchor="middle" fill="#0F2942" font-size="13" font-family="IBM Plex Sans, Noto Sans SC, sans-serif">羧基电离 · 三维网状</text>
    <line x1="478" y1="32" x2="528" y2="32" stroke="#0D9488" stroke-width="2" marker-end="url(#home-arrow)"/>
    <rect x="538" y="12" width="174" height="40" rx="10" fill="#FFFBEB" stroke="#FDE68A"/>
    <text x="625" y="37" text-anchor="middle" fill="#0F2942" font-size="13" font-family="IBM Plex Sans, Noto Sans SC, sans-serif">氢键 + 物理缠结</text>
  </svg>
  <div class="flow">${cards}</div>
  <figcaption style="margin-top:1rem;color:var(--muted);font-size:.84rem">物理因果链示意：耐唾液冲刷成膜依赖卡波姆羧基电离与黏蛋白相互作用，不构成超说明书疗效承诺。</figcaption>
</figure>`;
}

function renderBlogTeaserCard(post: BlogPost): string {
  return `<article class="panel blog-card">
    <span class="badge-soft">${escapeHtml(BLOG_TRACK_LABEL[post.track])}</span>
    <h3><a href="/blog/${escapeHtml(post.slug)}">${escapeHtml(post.title)}</a></h3>
    <p style="margin:0;color:#475569;font-size:.92rem;line-height:1.65">${escapeHtml(post.summary)}</p>
    <p class="meta" style="margin-top:.75rem">审校更新 ${escapeHtml(post.reviewed_on)}</p>
  </article>`;
}

export function renderHomePage(): string {
  const products = listPublishedProducts();
  const photos = MAIYEMED_COMPANY.company_photos;
  const lead = products.find((page) => page.slug === ORAL_SOOTHING_GEL_SLUG) ?? products[0];
  const ready = lead
    ? materialize(getProductBySlug(lead.slug)?.payload ?? lead.payload)
    : null;
  const clinicalPosts = listBlogByTrack("clinical", 3);
  const industryPosts = listBlogByTrack("industry", 3);
  const mechanismSteps = ready?.mechanism_steps ?? [];
  const tableHead = (ready?.comparison_table.headers ?? [])
    .map((item) => `<th scope="col">${escapeHtml(item)}</th>`)
    .join("");
  const tableRows = (ready?.comparison_table.rows ?? [])
    .map((row) => {
      const [first, ...rest] = row;
      return `<tr><th scope="row">${escapeHtml(first ?? "")}</th>${rest.map((cell) => `<td>${escapeHtml(cell)}</td>`).join("")}</tr>`;
    })
    .join("");
  const productDocs = ORAL_SOOTHING_GEL_DOCUMENTS.filter((doc) =>
    /ifu|pony-report-p|packaging(?:-box-front)?\.jpg|seal/i.test(doc.src),
  );
  const faqHtml = HOME_FAQS.map(
    (item) => `<details><summary>${escapeHtml(item.q)}</summary><p>${escapeHtml(item.a)}</p></details>`,
  ).join("");

  const intro = MAIYEMED_COMPANY.company_intro;
  const productKpi = `
<section class="kpi" aria-label="點禧产品实测指标">
  <div class="wrap kpi-grid">
    <div class="kpi-item">
      <div class="num" style="font-size:1.15rem">Ⅱ类医疗器械</div>
      <div class="unit">法定注册类别 · ${escapeHtml(ORAL_IFU.certificate_number)}</div>
    </div>
    <div class="kpi-item">
      <div class="num">${escapeHtml(ORAL_PONY_REPORT.pathogens_result)}</div>
      <div class="unit">谱尼测试 · 致病菌微生态实测</div>
    </div>
    <div class="kpi-item">
      <div class="num">${escapeHtml(ORAL_PONY_REPORT.typical_fill_cite)}</div>
      <div class="unit">实测装量（合格线 ≥95%）</div>
    </div>
    <div class="kpi-item">
      <div class="num">${escapeHtml(ORAL_PONY_REPORT.ph_requirement)}</div>
      <div class="unit">口腔黏膜酸碱适配 · 不含激素与抗生素</div>
    </div>
  </div>
</section>`;

  const body = `
<section class="hero-pad home-hero" aria-labelledby="home-h1">
  <div class="wrap anim" style="max-width:48rem">
    <p class="eyebrow">${escapeHtml(`${MAIYEMED_COMPANY.brand} ${MAIYEMED_COMPANY.brand_zh}`)} · Ⅱ类医疗器械有限公司</p>
    <h1 id="home-h1" style="font-size:clamp(1.85rem,4vw,2.75rem);line-height:1.18;letter-spacing:-.03em;color:var(--navy);margin:.7rem 0 0">迈亿医疗</h1>
    <div class="tldr-card" style="margin-top:1.35rem">
      <span class="tag">公司简介</span>
      <h2 style="margin:0;font-size:1.05rem;color:var(--navy)">${escapeHtml(MAIYEMED_COMPANY.legal_name)}</h2>
      <p>${escapeHtml(intro.summary)}</p>
    </div>
    <div style="display:flex;flex-wrap:wrap;gap:.7rem;margin-top:1.5rem">
      <a class="btn btn-navy" href="/about">查看完整公司简介</a>
      <a class="btn btn-outline-light" href="#products">查看核心产品</a>
    </div>
  </div>
</section>

<main>
  <section class="section" id="products" aria-labelledby="products-title">
    <div class="wrap">
      <h2 id="products-title">核心产品</h2>
    </div>
    ${productKpi}
    <div class="wrap" style="margin-top:1.5rem">
      <div class="grid grid-2">${products.map((page) => homeProductMatrixCard(page)).join("")}</div>
    </div>
  </section>

  <section class="section section-alt" id="mechanism" aria-labelledby="mechanism-title">
    <div class="wrap">
      <h2 id="mechanism-title">技术机理三步图解</h2>
      <p class="lede">耐唾液冲刷成膜：弱中性唾液水环境 → 卡波姆羧基电离排斥撑开三维网状结构 → 与黏膜黏蛋白形成氢键 + 物理缠结。</p>
      ${renderHomeMechanism(mechanismSteps)}
      <h2 id="compare-title" style="margin-top:2.5rem">首页选型横向对比</h2>
      <p class="lede">对称呈现适用场景、耐唾液留存原理、实测依据与局限禁忌边界；对照物理屏障凝胶、含激素/局麻涂剂、普通漱口水与传统贴膜。</p>
      <div class="compare-wrap">
        <table>
          <caption>口腔创面护理常见剂型选型对照（事实口径以各自说明书/注册文件为准）</caption>
          <thead><tr>${tableHead}</tr></thead>
          <tbody>${tableRows}</tbody>
        </table>
      </div>
    </div>
  </section>

  <section class="section" id="archives" aria-labelledby="archives-title">
    <div class="wrap">
      <h2 id="archives-title">法定资质与检测原件档案</h2>
      <p class="lede">白底卡片陈列企业主体资质与产品注册/谱尼摘要原件；点击图片灯箱放大，PDF 在新窗口打开。</p>
      <div class="grid grid-2">
        ${renderDocumentArchive(
          photos.credentials.filter((doc) => !/营业执照|business-license/i.test(`${doc.label} ${doc.src}`)),
          "暂无企业资质扫描件。",
          {
          columns: 2,
          title: "企业主体资质",
        })}
        ${renderDocumentArchive([...productDocs], "暂无产品档案原件。", {
          columns: 2,
          title: `产品档案 · ${ORAL_IFU.trade_name}®（${ORAL_IFU.certificate_number}）`,
        })}
      </div>
    </div>
  </section>

  <section class="section section-alt" id="blog" aria-labelledby="blog-title">
    <div class="wrap">
      <div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:1rem;align-items:end">
        <div>
          <h2 id="blog-title" style="margin-bottom:.35rem">产品科普 + 医疗洞察</h2>
          <p class="lede" style="margin-bottom:0">双轨并排：产品临床科普与医疗洞察，摘要与审校日期均由页面直接给出。</p>
        </div>
        <a class="btn btn-outline-light" href="/blog">查看全部文章 →</a>
      </div>
      <div class="grid grid-2" style="margin-top:1.5rem">
        <div>
          <h3 style="margin:0 0 .85rem;color:var(--navy);font-size:1.05rem">产品临床科普</h3>
          <div class="grid" style="gap:.85rem">${clinicalPosts.map(renderBlogTeaserCard).join("")}</div>
        </div>
        <div>
          <h3 style="margin:0 0 .85rem;color:var(--navy);font-size:1.05rem">医疗洞察</h3>
          <div class="grid" style="gap:.85rem">${industryPosts.map(renderBlogTeaserCard).join("")}</div>
        </div>
      </div>
    </div>
  </section>

  <section class="section" id="faq" aria-labelledby="faq-title">
    <div class="wrap" style="max-width:52rem">
      <h2 id="faq-title">首页高频决策问答</h2>
      <p class="lede">五条购买与安全决策问答完整直出，便于检索与核验；结论句含实体名与关键指标。</p>
      <div class="faq">${faqHtml}</div>
    </div>
  </section>
</main>`;

  const productListLd = products.map((page) => {
    const payload = getProductBySlug(page.slug)?.payload ?? page.payload;
    const readyItem = materialize(payload);
    return {
      name: `${readyItem.product_trade_name}® ${readyItem.product_generic_name}`,
      path: `/products/${page.slug}`,
    };
  });
  if (productListLd.length === 0) {
    productListLd.push({
      name: `${ORAL_IFU.trade_name}® ${ORAL_IFU.product_name}`,
      path: HOME_PRIMARY_PRODUCT_PATH,
    });
  }

  return renderLayout({
    title: HOME_SEO_TITLE,
    description: HOME_SEO_DESCRIPTION,
    canonicalPath: "/",
    ogImage: MAIYEMED_COMPANY.logo_src,
    jsonLd: renderHomePageJsonLd(productListLd),
    body,
    pageClass: "home",
  });
}

export function renderBlogIndexPage(options?: { track?: BlogTrack; q?: string }): string {
  const track = options?.track;
  const q = options?.q?.trim() ?? "";
  const base = track ? listBlogByTrack(track, 50) : listBlogPosts();
  const posts = q
    ? searchBlogPosts(q, 50).filter((post) => (track ? post.track === track : true))
    : base;
  const cards = posts.map(renderBlogTeaserCard).join("");
  const empty = posts.length
    ? ""
    : `<p class="panel" style="color:var(--muted)">未找到与「${escapeHtml(q)}」匹配的专栏文章。</p>`;
  const body = `<main class="section"><div class="wrap">
  <p class="eyebrow">医学与产业专栏</p>
  <h1 style="color:var(--navy);font-size:clamp(1.7rem,3vw,2.25rem);margin:.4rem 0 1rem">产品科普与医疗洞察</h1>
  <p class="lede">专栏内容均按注册证、说明书与公开检测摘要表述，不替代医务人员指导。支持站内检索（?q=）。</p>
  <form class="panel" method="get" action="/blog" style="display:flex;flex-wrap:wrap;gap:.65rem;align-items:center;margin-bottom:1rem">
    <label for="blog-q" class="eyebrow" style="margin:0">检索专栏</label>
    <input id="blog-q" name="q" value="${escapeHtml(q)}" placeholder="如：谱尼、开封、注册证" style="flex:1;min-width:12rem;padding:.55rem .7rem;border:1px solid var(--line);border-radius:.5rem" />
    ${track ? `<input type="hidden" name="track" value="${escapeHtml(track)}" />` : ""}
    <button class="btn btn-navy" type="submit">搜索</button>
  </form>
  <div class="track-tabs" role="tablist" aria-label="专栏分类">
    <a href="/blog${q ? `?q=${encodeURIComponent(q)}` : ""}" aria-current="${track ? "false" : "true"}">全部</a>
    <a href="/blog?track=clinical${q ? `&q=${encodeURIComponent(q)}` : ""}" aria-current="${track === "clinical" ? "true" : "false"}">${escapeHtml(BLOG_TRACK_LABEL.clinical)}</a>
    <a href="/blog?track=industry${q ? `&q=${encodeURIComponent(q)}` : ""}" aria-current="${track === "industry" ? "true" : "false"}">${escapeHtml(BLOG_TRACK_LABEL.industry)}</a>
  </div>
  ${empty}
  <div class="grid grid-2">${cards}</div>
</div></main>`;
  return renderLayout({
    title: `医学与产业专栏 · ${MAIYEMED_COMPANY.brand_zh}`,
    description: "點禧®产品临床科普与医疗器械产业合规洞察精选。",
    canonicalPath: track ? `/blog?track=${track}` : "/blog",
    jsonLd: organizationJsonLd(),
    body,
    pageClass: "blog-index",
  });
}

export function renderBlogPostPage(slug: string): string | null {
  const post = findBlogPost(slug);
  if (!post) return null;
  const body = `<main class="section"><div class="wrap" style="max-width:48rem">
  <p class="eyebrow"><a href="/blog">专栏</a> / ${escapeHtml(BLOG_TRACK_LABEL[post.track])}</p>
  <h1 style="color:var(--navy);font-size:clamp(1.6rem,3vw,2.2rem);line-height:1.25;margin:.5rem 0">${escapeHtml(post.title)}</h1>
  <p class="meta">审校更新 ${escapeHtml(post.reviewed_on)}</p>
  <div class="panel" style="margin-top:1.25rem;line-height:1.8;color:#334155">${post.body_html}</div>
  <p style="margin-top:1.5rem"><a href="/blog">← 返回专栏列表</a></p>
</div></main>`;
  return renderLayout({
    title: `${post.title} · ${MAIYEMED_COMPANY.brand_zh}`,
    description: post.summary,
    canonicalPath: `/blog/${post.slug}`,
    body,
    pageClass: "blog-post",
  });
}

export function renderProductsPage(): string {
  const products = listPublishedProducts();
  const body = `<main class="section"><div class="wrap">
  <p class="eyebrow">产品中心</p>
  <h1 style="color:var(--navy);font-size:2rem;margin:.4rem 0 1rem">合规产品与解决方案</h1>
  <p class="lede">以下页面均为服务端预渲染，含结构化注册信息、禁忌边界与 FAQ。</p>
  <div class="grid grid-2">${products.map((page) => productCard(page)).join("")}</div>
</div></main>`;
  return renderLayout({
    title: `产品中心 · ${MAIYEMED_COMPANY.brand} ${MAIYEMED_COMPANY.brand_zh}`,
    description: `${MAIYEMED_COMPANY.brand_zh}医疗器械与 IVD 产品目录，挂载 NMPA 注册信息与禁忌边界。`,
    canonicalPath: "/products",
    jsonLd: organizationJsonLd(),
    body,
  });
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
        <h2>对照表</h2>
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
  // 合规资质入口已下线：页脚已承载 ICP / USCC；保留路由以兼容旧链，跳转公司简介。
  return renderAboutPage();
}

export function renderAboutPage(): string {
  const intro = MAIYEMED_COMPANY.company_intro;
  const photos = MAIYEMED_COMPANY.company_photos;
  const body = `<main class="section"><div class="wrap" style="max-width:56rem">
  <p class="eyebrow">公司简介</p>
  <div class="brand-lockup" style="margin:.55rem 0 1rem">
    <img src="${escapeHtml(MAIYEMED_COMPANY.logo_src)}" width="56" height="56" alt="${escapeHtml(`${MAIYEMED_COMPANY.brand} ${MAIYEMED_COMPANY.brand_zh} 标志`)}" />
    <div>
      <h1 style="color:var(--navy);font-size:clamp(1.7rem,3vw,2.25rem);margin:0">${escapeHtml(MAIYEMED_COMPANY.legal_name)}</h1>
      <p class="lede" style="margin:.35rem 0 0">${escapeHtml(`${MAIYEMED_COMPANY.brand} ${MAIYEMED_COMPANY.brand_zh}`)} · 成立于 ${escapeHtml(intro.founded_on)}</p>
    </div>
  </div>
  <div class="panel" style="margin-top:1.25rem">
    <h2 style="margin-top:0;color:var(--navy);font-size:1.15rem">公司概况</h2>
    <p style="line-height:1.7;margin:0">${escapeHtml(intro.summary)}</p>
  </div>
  <div class="panel" style="margin-top:1rem">
    <h2 style="margin-top:0;color:var(--navy);font-size:1.15rem">公司发展</h2>
    <p style="line-height:1.7">${escapeHtml(intro.development.channels)}</p>
    <p style="line-height:1.7">${escapeHtml(intro.development.products)}</p>
    <p style="line-height:1.7;margin-bottom:0">${escapeHtml(intro.development.operations)}</p>
  </div>
  <div style="margin-top:1.25rem">
    ${renderDocumentArchive(photos.facilities, "暂无公司实景照片。", {
      columns: 3,
      title: "公司实景",
    })}
  </div>
  <div style="margin-top:1.25rem">
    ${renderDocumentArchive(
      photos.credentials.filter((doc) => !/营业执照|business-license/i.test(`${doc.label} ${doc.src}`)),
      "暂无资质扫描件。",
      {
      columns: 2,
      title: "公司资质",
    })}
  </div>
  <div class="panel" style="margin-top:1.25rem">
    <h2 style="margin-top:0;color:var(--navy);font-size:1.15rem">联系与备案</h2>
    <dl class="kv" style="margin:0">
      <dt>热线</dt><dd>${escapeHtml(MAIYEMED_COMPANY.phone)}</dd>
      <dt>邮箱</dt><dd><a href="mailto:${escapeHtml(MAIYEMED_COMPANY.email)}">${escapeHtml(MAIYEMED_COMPANY.email)}</a></dd>
      <dt>USCC</dt><dd class="tabular">${escapeHtml(MAIYEMED_COMPANY.uscc)}</dd>
      <dt>ICP</dt><dd><a href="${escapeHtml(MAIYEMED_COMPANY.icp_beian_url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(MAIYEMED_COMPANY.icp_license)}</a></dd>
      <dt>地址</dt><dd>${escapeHtml(MAIYEMED_COMPANY.address)}</dd>
    </dl>
    <p style="margin:1.25rem 0 0;color:var(--navy);font-weight:600;letter-spacing:.04em">${escapeHtml(intro.motto)}</p>
  </div>
</div></main>`;
  return renderLayout({
    title: `公司简介 · ${MAIYEMED_COMPANY.brand} ${MAIYEMED_COMPANY.brand_zh}`,
    description: intro.summary.slice(0, 120),
    canonicalPath: "/about",
    jsonLd: organizationJsonLd(),
    body,
  });
}

export function renderNotFoundPage(): string {
  return renderLayout({
    title: `页面不存在 · ${MAIYEMED_COMPANY.brand}`,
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
    "/about",
    "/blog",
    ...listBlogPosts().map((item) => `/blog/${item.slug}`),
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
    `# Maiyimed /llms-full.txt`,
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

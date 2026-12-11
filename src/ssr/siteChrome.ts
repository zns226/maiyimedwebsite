import { getAuthorityAnchors, getAuthoritySameAs } from "../data/homeContent";
import { MAIYEMED_COMPANY } from "../data/maiyemed";
import { escapeHtml } from "./escapeHtml";

/** 浏览器与 Node 同源可读；浏览器无 process 时回退备案域名官网 */
function resolveSiteOrigin(): string {
  const fromProcess =
    typeof process !== "undefined" && typeof process.env?.SITE_ORIGIN === "string"
      ? process.env.SITE_ORIGIN.trim()
      : "";
  if (fromProcess) {
    return fromProcess;
  }
  const fromVite =
    typeof import.meta !== "undefined" &&
    typeof (import.meta as ImportMeta & { env?: { SITE_ORIGIN?: string } }).env?.SITE_ORIGIN === "string"
      ? (import.meta as ImportMeta & { env?: { SITE_ORIGIN?: string } }).env!.SITE_ORIGIN!.trim()
      : "";
  return fromVite || `https://www.${MAIYEMED_COMPANY.domain}`;
}

export const SITE_ORIGIN = resolveSiteOrigin();

export const SITE_CSS = `
@import url("https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600;700&family=Noto+Sans+SC:wght@400;500;700&display=swap");
:root{
  --navy:#0F2942;--teal:#0D9488;--sky:#0284C7;--amber:#B45309;--amber-bg:#FFFBEB;
  --bg:#FFFFFF;--bg-alt:#F8FAFC;--line:#E2E8F0;--text:#0F172A;--muted:#64748B;--soft:#F1F5F9;
}
*{box-sizing:border-box}html{scroll-behavior:smooth}
body{margin:0;font-family:"IBM Plex Sans","Noto Sans SC",sans-serif;background:var(--bg);color:var(--text);line-height:1.65;-webkit-font-smoothing:antialiased}
a{color:var(--teal);text-decoration:none}a:hover{color:var(--sky)}
.wrap{max-width:80rem;margin:0 auto;padding:0 1.5rem}
.topnav{position:sticky;top:0;z-index:50;height:68px;display:flex;align-items:center;background:rgba(255,255,255,.95);backdrop-filter:blur(12px);border-bottom:1px solid var(--line)}
.topnav-inner{width:100%;display:flex;align-items:center;justify-content:space-between;gap:1rem}
.logo{display:inline-flex;align-items:center;gap:.65rem;color:var(--navy);font-weight:700;font-size:1.05rem;text-decoration:none}
.logo-mark{width:2rem;height:2rem;object-fit:contain;flex:0 0 auto;display:block}
.logo .sep{width:1px;height:1rem;background:#CBD5E1}
.logo .zh{font-weight:500;color:var(--muted);font-size:.92rem}
.brand-lockup{display:inline-flex;align-items:center;gap:.55rem}
.brand-lockup img{width:2.75rem;height:2.75rem;object-fit:contain}
.nav-mid{display:flex;flex-wrap:wrap;gap:1.05rem;align-items:center}
.nav-mid a{color:#334155;font-size:.9rem;position:relative;padding:.2rem 0;text-decoration:none}
.nav-mid a:hover{color:var(--navy)}
.nav-mid a::after{content:"";position:absolute;left:0;right:0;bottom:0;height:1px;background:var(--teal);transform:scaleX(0);transition:transform .2s ease}
.nav-mid a:hover::after{transform:scaleX(1)}
.nav-right{display:flex;gap:.6rem;align-items:center;flex-wrap:wrap}
.nav-toggle{display:none;border:1px solid #CBD5E1;background:#fff;color:var(--navy);border-radius:.5rem;padding:.45rem .7rem;font-weight:600;font-size:.84rem;cursor:pointer}
.nav-drawer{display:none;position:fixed;inset:68px 0 0 0;background:rgba(15,41,66,.42);z-index:60}
.nav-drawer.open{display:block}
.nav-drawer-panel{background:#fff;border-bottom:1px solid var(--line);padding:1rem 1.25rem 1.35rem;display:grid;gap:.35rem}
.nav-drawer-panel a{display:block;padding:.7rem .35rem;color:var(--navy);font-weight:600;text-decoration:none;border-bottom:1px solid var(--line)}
.nav-drawer-panel a:last-child{border-bottom:0}
.btn{display:inline-flex;align-items:center;justify-content:center;padding:.65rem 1.1rem;border-radius:.55rem;font-weight:600;font-size:.9rem;border:1px solid transparent;text-decoration:none;cursor:pointer;transition:background .15s,border-color .15s,color .15s}
.btn-navy{background:var(--navy);color:#fff}.btn-navy:hover{background:#163954;color:#fff}
.btn-teal{background:var(--teal);color:#fff}.btn-teal:hover{background:#0F766E;color:#fff}
.btn-ghost{background:transparent;color:#334155;border-color:#CBD5E1}.btn-ghost:hover{background:var(--soft);color:var(--navy)}
.btn-outline-light{background:transparent;color:var(--navy);border-color:#CBD5E1}
.section{padding:3.5rem 0}.section-alt{background:var(--bg-alt)}
.section h2{font-size:1.55rem;margin:0 0 .75rem;color:var(--navy);letter-spacing:-.02em}
.lede{color:var(--muted);max-width:42rem;margin:0 0 1.5rem;font-size:1.02rem}
.eyebrow{margin:0;color:var(--muted);font-size:.84rem;font-weight:500}
.grid{display:grid;gap:1.25rem}
@media(min-width:900px){
  .grid-2{grid-template-columns:1fr 1fr}
  .grid-3{grid-template-columns:repeat(3,1fr)}
  .grid-4{grid-template-columns:repeat(4,1fr)}
  .split-hero{grid-template-columns:7fr 5fr;align-items:center;gap:2.5rem}
  .detail-layout{grid-template-columns:minmax(0,8fr) minmax(280px,4fr);align-items:start;gap:2rem}
}
.panel{background:#fff;border:1px solid var(--line);border-radius:1rem;padding:1.25rem}
.tldr-card{background:var(--soft);border:1px solid var(--line);border-radius:1rem;padding:1.35rem 1.5rem;position:relative}
.tldr-card .tag{position:absolute;top:1rem;right:1rem;font-size:.72rem;color:var(--muted);border:1px solid #CBD5E1;padding:.2rem .5rem;border-radius:.35rem;background:#fff}
.tldr-card p{margin:.75rem 0 0;color:#334155;line-height:1.75}
.kpi{border-top:1px solid var(--line);border-bottom:1px solid var(--line);background:#fff}
.kpi-grid{display:grid;grid-template-columns:repeat(2,1fr)}
@media(min-width:900px){.kpi-grid{grid-template-columns:repeat(4,1fr)}}
.kpi-item{padding:1.35rem 1.1rem;border-right:1px solid var(--line)}
.kpi-item:last-child{border-right:none}
.kpi-item .num{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:1.75rem;font-weight:700;color:var(--navy);letter-spacing:-.03em}
.kpi-item .unit{color:var(--muted);font-size:.86rem;margin-top:.35rem}
.panel.product-card{overflow:hidden;padding:0}
.product-card .product-card-body{padding:1.15rem 1.25rem 1.35rem}
.product-card-media{display:block;background:#F1F5F9;border-bottom:1px solid var(--line);line-height:0}
.product-card-media img{display:block;width:100%;aspect-ratio:4/3;object-fit:contain;object-position:center;background:#F8FAFC;min-height:12rem}
.product-card h3{margin:.35rem 0;font-size:1.12rem;color:var(--navy)}
.product-card .meta{color:var(--muted);font-size:.88rem;margin:0 0 .75rem}
.product-card .cert{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:.84rem;color:#334155}
.product-shelf-photo{margin:0 0 1.25rem;border-radius:.75rem;overflow:hidden;border:1px solid var(--line);background:#fff}
.product-shelf-photo img{display:block;width:100%;max-height:22rem;object-fit:contain;background:#F8FAFC}
.visual-card{background:linear-gradient(160deg,#F8FAFC 0%,#E0F2FE 48%,#CCFBF1 100%);border:1px solid var(--line);border-radius:1.25rem;padding:1.5rem;min-height:280px;position:relative;overflow:hidden}
.visual-card svg{width:100%;height:auto;display:block}
.visual-badge{position:absolute;left:1.1rem;bottom:1.1rem;background:#fff;border:1px solid var(--line);border-radius:.75rem;padding:.7rem .85rem;font-size:.8rem;color:#334155;max-width:14rem}
table{width:100%;border-collapse:collapse;font-size:.92rem}
th,td{border-top:1px solid var(--line);padding:.85rem .75rem;text-align:left;vertical-align:top}
th{background:var(--soft);color:var(--navy);font-weight:600}
.tabular{font-variant-numeric:tabular-nums;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}
.warn-box{background:var(--amber-bg);border:1px solid #FDE68A;border-radius:1rem;padding:1.1rem 1.2rem;color:#78350F}
.pros-box{background:#F0FDFA;border:1px solid #99F6E4;border-radius:1rem;padding:1.1rem 1.2rem}
.sticky-side{position:static}
@media(min-width:1024px){.sticky-side{position:sticky;top:6rem}}
.doc-thumb{display:block;border:1px solid var(--line);border-radius:.75rem;overflow:hidden;background:#fff;cursor:zoom-in}
.doc-thumb img{width:100%;height:120px;object-fit:cover;display:block}
.doc-thumb span{display:block;padding:.55rem .7rem;font-size:.78rem;color:var(--muted)}
.footer{background:var(--navy);color:#CBD5E1;padding:3rem 0 2.5rem;margin-top:3rem}
.footer a{color:#5EEAD4}
.footer h3{color:#fff;font-size:.95rem;margin:0 0 .75rem}
.footer .meta{font-size:.86rem;opacity:.88;margin:.35rem 0}
.footer-grid{display:grid;gap:1.5rem}
@media(min-width:800px){.footer-grid{grid-template-columns:2fr 1fr 1.2fr}}
.footer-legal{margin-top:1.5rem;padding-top:1.25rem;border-top:1px solid rgba(148,163,184,.35);font-size:.78rem;line-height:1.7;opacity:.85}
.lightbox{position:fixed;inset:0;background:rgba(15,41,66,.82);display:none;align-items:center;justify-content:center;z-index:80;padding:1.5rem}
.lightbox.open{display:flex}
.lightbox img{max-width:min(960px,100%);max-height:88vh;border-radius:.75rem;background:#fff}
.lightbox button{position:absolute;top:1rem;right:1rem;border:0;background:#fff;color:var(--navy);border-radius:.5rem;padding:.45rem .7rem;font-weight:600;cursor:pointer}
.faq details{border:1px solid var(--line);border-radius:.85rem;background:#fff;padding:.85rem 1rem}
.faq details+details{margin-top:.65rem}
.faq summary{cursor:pointer;font-weight:600;color:var(--navy)}
.faq details p{margin:.65rem 0 0;color:#475569}
.copy-btn{margin-left:.4rem;border:1px solid #CBD5E1;background:#fff;border-radius:.4rem;padding:.15rem .45rem;font-size:.72rem;cursor:pointer;color:#475569}
.kv{display:grid;grid-template-columns:auto 1fr;gap:.35rem .75rem;font-size:.88rem}
.kv dt{color:var(--muted)}.kv dd{margin:0;color:var(--text);font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:.82rem}
.flow{display:grid;gap:1rem}@media(min-width:900px){.flow{grid-template-columns:repeat(3,1fr)}}
.flow-step{background:#fff;border:1px solid var(--line);border-radius:1rem;padding:1.1rem}
.flow-step .n{width:1.85rem;height:1.85rem;border-radius:999px;background:var(--navy);color:#fff;display:grid;place-items:center;font-size:.85rem;font-weight:700;margin-bottom:.7rem}
.hero-pad{padding:3.5rem 0 2.5rem}
.home-hero{background:linear-gradient(180deg,#F8FAFC 0%,#FFFFFF 72%);border-bottom:1px solid var(--line)}
.badge-soft{display:inline-flex;align-items:center;gap:.35rem;border:1px solid #CBD5E1;background:#fff;color:#475569;border-radius:.4rem;padding:.2rem .55rem;font-size:.75rem;font-weight:600}
.boundary-note{margin:0;padding:.75rem .9rem;border-radius:.75rem;background:var(--amber-bg);border:1px solid #FDE68A;color:#78350F;font-size:.86rem;line-height:1.6}
.blog-card h3{margin:.4rem 0 .55rem;font-size:1.05rem;color:var(--navy)}
.blog-card .meta{margin:0;color:var(--muted);font-size:.82rem}
.compare-wrap{overflow:auto;border:1px solid var(--line);border-radius:1rem;background:#fff}
.compare-wrap table{min-width:52rem}
.compare-wrap caption{caption-side:top;text-align:left;padding:1rem 1rem .35rem;font-weight:600;color:var(--navy)}
.track-tabs{display:flex;flex-wrap:wrap;gap:.5rem;margin:0 0 1rem}
.track-tabs a{display:inline-flex;padding:.4rem .75rem;border-radius:.5rem;border:1px solid #CBD5E1;color:#334155;font-size:.86rem;font-weight:600;text-decoration:none;background:#fff}
.track-tabs a[aria-current="true"]{background:var(--navy);border-color:var(--navy);color:#fff}
.nav-phone-short{display:none}
@media(max-width:1100px){
  .nav-mid{gap:.75rem}
  .nav-mid a{font-size:.84rem}
  .nav-right .btn-navy{padding:.55rem .8rem;font-size:.82rem}
  .nav-phone-full{display:none}
  .nav-phone-short{display:inline}
}
@media(max-width:899px){
  .nav-mid,.nav-right .btn-ghost{display:none}
  .nav-toggle{display:inline-flex}
  .hero-pad{padding:2.25rem 0}
}
@keyframes rise{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
.anim{animation:rise .7s ease both}
@media(prefers-reduced-motion:reduce){.anim{animation:none}}
`;

export function absoluteUrl(pathname: string): string {
  if (pathname.startsWith("http")) {
    return pathname;
  }
  return `${SITE_ORIGIN}${pathname.startsWith("/") ? pathname : `/${pathname}`}`;
}

const SITE_UI_SCRIPT = `
(function(){
  var box=document.getElementById('doc-lightbox');
  if(box){
    var img=box.querySelector('img');
    var closeBtn=box.querySelector('button');
    function close(){ box.classList.remove('open'); }
    document.querySelectorAll('[data-lightbox]').forEach(function(el){
      el.addEventListener('click', function(e){
        e.preventDefault();
        var src=el.getAttribute('href')||el.getAttribute('data-src');
        if(!src||!img) return;
        img.src=src; box.classList.add('open');
      });
    });
    closeBtn&&closeBtn.addEventListener('click', close);
    box.addEventListener('click', function(e){ if(e.target===box) close(); });
  }
  document.querySelectorAll('[data-copy]').forEach(function(btn){
    btn.addEventListener('click', function(){
      var v=btn.getAttribute('data-copy')||'';
      if(navigator.clipboard) navigator.clipboard.writeText(v);
      btn.textContent='已复制';
      setTimeout(function(){ btn.textContent='复制'; }, 1200);
    });
  });
  var toggle=document.getElementById('nav-toggle');
  var drawer=document.getElementById('nav-drawer');
  if(toggle&&drawer){
    function setOpen(open){
      drawer.classList.toggle('open', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      document.body.style.overflow=open?'hidden':'';
    }
    toggle.addEventListener('click', function(){ setOpen(!drawer.classList.contains('open')); });
    drawer.addEventListener('click', function(e){ if(e.target===drawer) setOpen(false); });
    drawer.querySelectorAll('a').forEach(function(a){ a.addEventListener('click', function(){ setOpen(false); }); });
    document.addEventListener('keydown', function(e){ if(e.key==='Escape') setOpen(false); });
  }
})();
`;

const PRIMARY_NAV: Array<{ href: string; label: string }> = [
  { href: "/", label: "首页" },
  { href: "/products", label: "产品中心" },
  { href: "/#mechanism", label: "核心机理与对比" },
  { href: "/#archives", label: "资质与检测" },
  { href: "/blog", label: "医学与产业专栏" },
  { href: "/#contact-verify", label: "联系与合规核验" },
];

export function renderVisualIllustration(kind: "oral" | "cardiac" | "ivd" | "home"): string {
  if (kind === "oral") {
    return `<div class="visual-card" aria-hidden="true">
      <svg viewBox="0 0 420 320" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="24" y="36" width="372" height="248" rx="24" fill="#fff" stroke="#E2E8F0"/>
        <circle cx="210" cy="150" r="78" fill="#CCFBF1" stroke="#0D9488" stroke-width="2"/>
        <path d="M150 150c20-36 50-54 60-54s40 18 60 54c-20 36-50 54-60 54s-40-18-60-54z" fill="#99F6E4" opacity=".7"/>
        <path d="M168 148c18 8 34 12 42 12s24-4 42-12" stroke="#0F2942" stroke-width="2.5" stroke-linecap="round"/>
        <circle cx="188" cy="136" r="4" fill="#0284C7"/><circle cx="232" cy="136" r="4" fill="#0284C7"/>
        <circle cx="210" cy="168" r="3.5" fill="#0D9488"/>
        <path d="M120 220h180" stroke="#CBD5E1" stroke-dasharray="4 6"/>
      </svg>
      <div class="visual-badge">卡波姆三维网状黏附示意 · 物理屏障成膜</div>
    </div>`;
  }
  if (kind === "ivd") {
    return `<div class="visual-card" aria-hidden="true">
      <svg viewBox="0 0 420 320" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="24" y="36" width="372" height="248" rx="24" fill="#fff" stroke="#E2E8F0"/>
        <rect x="150" y="70" width="120" height="180" rx="16" fill="#E0F2FE" stroke="#0284C7"/>
        <rect x="170" y="100" width="80" height="18" rx="4" fill="#BAE6FD"/>
        <rect x="170" y="132" width="80" height="8" rx="2" fill="#7DD3FC"/>
        <circle cx="210" cy="180" r="18" fill="#0284C7" opacity=".25"/>
        <circle cx="210" cy="180" r="8" fill="#0284C7"/>
      </svg>
      <div class="visual-badge">体外诊断试剂 · 方法学核验示意</div>
    </div>`;
  }
  if (kind === "cardiac") {
    return `<div class="visual-card" aria-hidden="true">
      <svg viewBox="0 0 420 320" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="24" y="36" width="372" height="248" rx="24" fill="#fff" stroke="#E2E8F0"/>
        <path d="M210 92c-28 0-52 22-52 52 0 48 52 84 52 84s52-36 52-84c0-30-24-52-52-52z" fill="#FEE2E2" stroke="#0F2942" stroke-width="2"/>
        <path d="M120 210h40l18-34 22 58 20-40 16 16h64" stroke="#0D9488" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
      <div class="visual-badge">植入式心律管理 · 临床评估示意</div>
    </div>`;
  }
  return `<div class="visual-card" aria-hidden="true">
    <svg viewBox="0 0 420 320" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="24" y="36" width="372" height="248" rx="24" fill="#fff" stroke="#E2E8F0"/>
      <circle cx="150" cy="150" r="46" fill="#CCFBF1"/><circle cx="230" cy="150" r="62" fill="#E0F2FE" opacity=".9"/>
      <path d="M110 220h200" stroke="#CBD5E1"/><path d="M130 236h160" stroke="#E2E8F0"/>
    </svg>
    <div class="visual-badge">NMPA 合规 · ISO 13485 质控体系</div>
  </div>`;
}

export function renderLayout(options: {
  title: string;
  description: string;
  canonicalPath: string;
  ogImage?: string;
  jsonLd?: string | string[];
  body: string;
  pageClass?: string;
}): string {
  const canonical = absoluteUrl(options.canonicalPath);
  const ogImage = absoluteUrl(options.ogImage ?? MAIYEMED_COMPANY.logo_mark_src);
  const jsonBlocks = (Array.isArray(options.jsonLd) ? options.jsonLd : options.jsonLd ? [options.jsonLd] : [])
    .map((block, index) => `<script type="application/ld+json" id="jsonld-${index}">${block}</script>`)
    .join("\n");
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${escapeHtml(options.title)}</title>
<meta name="description" content="${escapeHtml(options.description)}" />
<link rel="canonical" href="${escapeHtml(canonical)}" />
<link rel="alternate" hreflang="zh-CN" href="${escapeHtml(canonical)}" />
<link rel="icon" type="image/png" href="${escapeHtml(MAIYEMED_COMPANY.logo_mark_src)}" />
<link rel="apple-touch-icon" href="${escapeHtml(MAIYEMED_COMPANY.logo_mark_src)}" />
<meta property="og:type" content="website" />
<meta property="og:locale" content="zh_CN" />
<meta property="og:site_name" content="${escapeHtml(`${MAIYEMED_COMPANY.brand} ${MAIYEMED_COMPANY.brand_zh}`)}" />
<meta property="og:title" content="${escapeHtml(options.title)}" />
<meta property="og:description" content="${escapeHtml(options.description)}" />
<meta property="og:url" content="${escapeHtml(canonical)}" />
<meta property="og:image" content="${escapeHtml(ogImage)}" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="${escapeHtml(options.title)}" />
<meta name="twitter:description" content="${escapeHtml(options.description)}" />
<meta name="twitter:image" content="${escapeHtml(ogImage)}" />
<meta name="robots" content="index,follow,max-image-preview:large" />
<style>${SITE_CSS}</style>
${jsonBlocks}
</head>
<body class="${escapeHtml(options.pageClass ?? "")}">
<header class="topnav">
  <div class="wrap topnav-inner">
    <a class="logo" href="/" aria-label="${escapeHtml(`${MAIYEMED_COMPANY.brand} ${MAIYEMED_COMPANY.brand_zh}`)}">
      <img class="logo-mark" src="${escapeHtml(MAIYEMED_COMPANY.logo_src)}" width="32" height="32" fetchpriority="high" decoding="async" alt="${escapeHtml(`${MAIYEMED_COMPANY.brand} ${MAIYEMED_COMPANY.brand_zh} 标识`)}" />
      <span>${escapeHtml(MAIYEMED_COMPANY.brand)}</span><span class="sep" aria-hidden="true"></span><span class="zh">${escapeHtml(MAIYEMED_COMPANY.brand_zh)}</span>
    </a>
    <nav class="nav-mid" aria-label="主导航">
      ${PRIMARY_NAV.map((item) => `<a href="${escapeHtml(item.href)}">${escapeHtml(item.label)}</a>`).join("")}
    </nav>
    <div class="nav-right">
      <a class="btn btn-navy" href="tel:${escapeHtml(MAIYEMED_COMPANY.phone)}" aria-label="合规核验热线 ${escapeHtml(MAIYEMED_COMPANY.phone)}"><span class="nav-phone-full">合规核验 ${escapeHtml(MAIYEMED_COMPANY.phone)}</span><span class="nav-phone-short">${escapeHtml(MAIYEMED_COMPANY.phone)}</span></a>
      <a class="btn btn-ghost" href="/admin">配置后台</a>
      <button type="button" class="nav-toggle" id="nav-toggle" aria-expanded="false" aria-controls="nav-drawer">菜单</button>
    </div>
  </div>
</header>
<div class="nav-drawer" id="nav-drawer">
  <div class="nav-drawer-panel" role="dialog" aria-label="移动端导航">
    ${PRIMARY_NAV.map((item) => `<a href="${escapeHtml(item.href)}">${escapeHtml(item.label)}</a>`).join("")}
    <a href="tel:${escapeHtml(MAIYEMED_COMPANY.phone)}">合规核验热线</a>
    <a href="/about">公司简介</a>
  </div>
</div>
${options.body}
<footer class="footer" id="site-footer">
  <div class="wrap footer-grid">
    <div>
      <p class="brand-lockup" style="margin:0 0 .55rem">
        <img src="${escapeHtml(MAIYEMED_COMPANY.logo_src)}" width="44" height="44" alt="" />
        <strong style="color:#fff;font-size:1.05rem">${escapeHtml(`${MAIYEMED_COMPANY.brand} ${MAIYEMED_COMPANY.brand_zh}`)}</strong>
      </p>
      <p class="meta">${escapeHtml(MAIYEMED_COMPANY.legal_name)}</p>
      <p class="meta">${escapeHtml(MAIYEMED_COMPANY.site_tagline)}</p>
      <p class="meta">请仔细阅读产品说明书或在医务人员的指导下购买和使用。本站信息不构成诊断、治疗建议或治愈承诺。</p>
    </div>
    <div>
      <h3>栏目导航</h3>
      <p class="meta"><a href="/products">产品中心</a></p>
      <p class="meta"><a href="/#mechanism">核心机理与对比</a></p>
      <p class="meta"><a href="/#archives">资质与检测</a></p>
      <p class="meta"><a href="/blog">医学与产业专栏</a></p>
      <p class="meta"><a href="/about">公司简介</a></p>
    </div>
    <div id="contact-verify">
      <h3>联系与合规核验（NAP）</h3>
      <p class="meta">法定全称 ${escapeHtml(MAIYEMED_COMPANY.legal_name)}</p>
      <p class="meta">统一社会信用代码 ${escapeHtml(MAIYEMED_COMPANY.uscc)}</p>
      <p class="meta">实体地址 ${escapeHtml(MAIYEMED_COMPANY.address)}</p>
      <p class="meta">合规核验电话 <a href="tel:${escapeHtml(MAIYEMED_COMPANY.phone)}">${escapeHtml(MAIYEMED_COMPANY.phone)}</a></p>
      <p class="meta">邮箱 <a href="mailto:${escapeHtml(MAIYEMED_COMPANY.email)}">${escapeHtml(MAIYEMED_COMPANY.email)}</a></p>
      <p class="meta">工信部 ICP <a href="${escapeHtml(MAIYEMED_COMPANY.icp_beian_url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(MAIYEMED_COMPANY.icp_license)}</a></p>
      ${getAuthorityAnchors()
        .map(
          (item) =>
            `<p class="meta"><a href="${escapeHtml(item.href)}"${item.href.startsWith("http") ? ' target="_blank" rel="noopener noreferrer"' : ""}>${escapeHtml(item.label)}</a></p>`,
        )
        .join("\n      ")}
    </div>
  </div>
  <div class="wrap footer-legal">${escapeHtml(MAIYEMED_COMPANY.privacy_medical_notice)}</div>
</footer>
<div class="lightbox" id="doc-lightbox" role="dialog" aria-modal="true" aria-label="资质原件预览">
  <button type="button">关闭</button>
  <img alt="资质原件放大预览" width="960" height="720" />
</div>
<script>${SITE_UI_SCRIPT}</script>
</body>
</html>`;
}

export function organizationJsonLd(): string {
  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": ["Organization", "MedicalOrganization"],
    name: `${MAIYEMED_COMPANY.brand} ${MAIYEMED_COMPANY.brand_zh}`,
    alternateName: MAIYEMED_COMPANY.legal_name,
    legalName: MAIYEMED_COMPANY.legal_name,
    url: SITE_ORIGIN,
    telephone: MAIYEMED_COMPANY.phone,
    email: MAIYEMED_COMPANY.email,
    sameAs: getAuthoritySameAs(),
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer support",
      telephone: MAIYEMED_COMPANY.phone,
      areaServed: "CN",
      availableLanguage: ["zh-CN"],
    },
    address: {
      "@type": "PostalAddress",
      addressCountry: "CN",
      addressRegion: "河北省",
      addressLocality: "唐山市",
      streetAddress: MAIYEMED_COMPANY.address,
    },
    identifier: {
      "@type": "PropertyValue",
      propertyID: "USCC",
      value: MAIYEMED_COMPANY.uscc,
    },
    medicalSpecialty: ["OralMedicine"],
    logo: absoluteUrl(MAIYEMED_COMPANY.logo_mark_src),
    image: absoluteUrl(MAIYEMED_COMPANY.logo_src),
  });
}

export function renderDocumentArchive(
  docs: Array<{ label: string; src: string; alt?: string }>,
  emptyNote: string,
  options?: { title?: string; columns?: 1 | 2 | 3 },
): string {
  const title = options?.title ?? "法定资质与检测原件档案";
  const cols = options?.columns ?? 1;
  if (docs.length === 0) {
    return `<div class="panel"><h3>${escapeHtml(title)}</h3><p class="meta" style="color:var(--muted)">${escapeHtml(emptyNote)}</p>
    <div class="visual-card" style="min-height:160px;margin-top:.75rem"><div class="visual-badge">NMPA 合规电子备案卡片</div></div></div>`;
  }
  const thumbs = docs
    .map((doc) => {
      const alt = doc.alt?.trim() || `${doc.label}（械注准相关原件，仅供资质核验）`;
      const isPdf = doc.src.toLowerCase().endsWith(".pdf");
      if (isPdf) {
        return `<a class="doc-thumb" href="${escapeHtml(doc.src)}" target="_blank" rel="noopener" style="cursor:pointer" aria-label="${escapeHtml(alt)}"><div style="height:120px;display:grid;place-items:center;background:var(--soft);color:var(--navy);font-weight:700;font-size:.9rem">PDF 原件</div><span>${escapeHtml(doc.label)} · 点击打开</span></a>`;
      }
      return `<a class="doc-thumb" href="${escapeHtml(doc.src)}" data-lightbox><img src="${escapeHtml(doc.src)}" alt="${escapeHtml(alt)}" width="320" height="120" loading="lazy" /><span>${escapeHtml(doc.label)}</span></a>`;
    })
    .join("");
  const gridCols =
    cols === 3 ? "repeat(3,minmax(0,1fr))" : cols === 2 ? "repeat(2,minmax(0,1fr))" : "1fr";
  return `<div class="panel"><h3 style="margin-top:0;color:var(--navy)">${escapeHtml(title)}</h3><p style="color:var(--muted);font-size:.86rem;margin:.35rem 0 .85rem">点击缩略图可灯箱放大阅览；PDF 原件在新窗口打开</p><div class="grid" style="grid-template-columns:${gridCols};gap:.75rem">${thumbs}</div></div>`;
}

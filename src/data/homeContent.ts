/**
 * 首页 SEO / FAQ / 权威锚点 SSOT — 与可见 HTML、JSON-LD、Footer 同源。
 */
import { MAIYEMED_COMPANY } from "./maiyemed";
import { ORAL_LAST_REVIEWED_AT, ORAL_SOOTHING_GEL_SLUG } from "./products/oral-soothing-gel";

/** 约 25–32 个中文字符：品牌 + 核心二类器械品类 */
export const HOME_SEO_TITLE = "迈亿医疗｜點禧口腔溃疡凝胶二类器械合规档案门户";

/** 约 120–160 字符，首句主语自包含 */
export const HOME_SEO_DESCRIPTION =
  "點禧®口腔溃疡凝胶为第二类医疗器械（晋械注准20262170068），用于口腔溃疡、炎症、义齿及术后创面疼痛缓解；谱尼测试致病菌未检出、装量约103%、pH4.5~7.5，不含激素抗生素。唐山迈亿医疗器械有限公司提供合规档案与核验服务。";

export const HOME_DATE_MODIFIED = ORAL_LAST_REVIEWED_AT;

export const HOME_FAQS: Array<{ q: string; a: string }> = [
  {
    q: "點禧®口腔溃疡凝胶是什么类别的器械？注册证号是多少？",
    a: "點禧®口腔溃疡凝胶为第二类医疗器械，注册证号晋械注准20262170068，注册人山西中烨医药科技有限公司；请与现行说明书同屏核验。",
  },
  {
    q: "點禧®适用于哪些口腔创面场景？",
    a: "點禧®口腔溃疡凝胶说明书适用范围包括口腔溃疡、口腔炎症、义齿佩戴与口腔术后创面疼痛缓解；不含激素与抗生素，以物理屏障成膜为主。",
  },
  {
    q: "谱尼测试对點禧®给出了哪些可核验指标？",
    a: "谱尼报告显示點禧®致病菌未检出、装量约103%（合格线≥95%）、pH实测5.75（要求4.5~7.5），属性能质控非疗效结论。",
  },
  {
    q: "对成分过敏或开封后还能用吗？",
    a: "點禧®说明书禁忌：对本品任一成分过敏者禁用；注意事项载明开封后仅20天内可用，超期不建议继续使用，并请放在儿童不易触及处。",
  },
  {
    q: "如何联系迈亿医疗做合规核验？",
    a: "唐山迈亿医疗核验电话400-1166-971，USCC 91130203MAKLXQF25D，冀ICP备2026051368号-1；热线仅处理资质查询与说明书索取。",
  },
];

/** 权威锚点：Footer 链接与 JSON-LD sameAs 必须字符级一致 */
export function getAuthorityAnchors(): Array<{ label: string; href: string }> {
  return [
    { label: "官方网站", href: MAIYEMED_COMPANY.official_website.replace(/\/$/, "") },
    {
      label: MAIYEMED_COMPANY.content_matrix.zhihu_label,
      href: MAIYEMED_COMPANY.content_matrix.zhihu_href,
    },
    {
      label: MAIYEMED_COMPANY.content_matrix.wechat_label,
      href: MAIYEMED_COMPANY.content_matrix.wechat_href,
    },
    {
      label: "企查查主体核验",
      href: `https://www.qcc.com/web/search?key=${encodeURIComponent(MAIYEMED_COMPANY.uscc)}`,
    },
  ];
}

export function getAuthoritySameAs(): string[] {
  return getAuthorityAnchors().map((item) => item.href);
}

export const HOME_PRIMARY_PRODUCT_PATH = `/products/${ORAL_SOOTHING_GEL_SLUG}`;

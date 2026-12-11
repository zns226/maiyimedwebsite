import {
  getAuthoritySameAs,
  HOME_DATE_MODIFIED,
  HOME_FAQS,
  HOME_PRIMARY_PRODUCT_PATH,
  HOME_SEO_DESCRIPTION,
  HOME_SEO_TITLE,
} from "../data/homeContent";
import { MAIYEMED_COMPANY } from "../data/maiyemed";
import {
  ORAL_IFU,
  ORAL_LAST_REVIEWED_AT,
  ORAL_PONY_REPORT,
  ORAL_SOOTHING_GEL_PAYLOAD,
  ORAL_SOOTHING_GEL_SLUG,
} from "../data/products/oral-soothing-gel";
import type { GEOPayload } from "../types";
import { absoluteUrl, SITE_ORIGIN } from "./siteChrome";

export interface GeoJsonLdInput {
  slug: string;
  payload: GEOPayload;
  canonicalPath: string;
  lastReviewedAt: string;
  pageName: string;
  breadcrumbs: Array<{ name: string; path: string }>;
}

function organizationNode() {
  return {
    "@type": ["Organization", "MedicalOrganization"],
    "@id": `${SITE_ORIGIN}/#organization`,
    name: `${MAIYEMED_COMPANY.brand} ${MAIYEMED_COMPANY.brand_zh}`,
    alternateName: MAIYEMED_COMPANY.legal_name,
    legalName: MAIYEMED_COMPANY.legal_name,
    url: SITE_ORIGIN,
    logo: absoluteUrl(MAIYEMED_COMPANY.logo_mark_src),
    image: absoluteUrl(MAIYEMED_COMPANY.logo_src),
    telephone: MAIYEMED_COMPANY.phone,
    email: MAIYEMED_COMPANY.email,
    sameAs: getAuthoritySameAs(),
    contactPoint: [
      {
        "@type": "ContactPoint",
        contactType: "customer support",
        telephone: MAIYEMED_COMPANY.phone,
        email: MAIYEMED_COMPANY.email,
        areaServed: "CN",
        availableLanguage: ["zh-CN"],
      },
    ],
    address: {
      "@type": "PostalAddress",
      addressCountry: "CN",
      addressRegion: "河北省",
      addressLocality: "唐山市",
      streetAddress: MAIYEMED_COMPANY.address,
    },
    identifier: [
      {
        "@type": "PropertyValue",
        propertyID: "USCC",
        value: MAIYEMED_COMPANY.uscc,
      },
      {
        "@type": "PropertyValue",
        propertyID: "ICP",
        value: MAIYEMED_COMPANY.icp_license,
      },
      {
        "@type": "PropertyValue",
        propertyID: "ICPFilingNote",
        value: MAIYEMED_COMPANY.icp_filing_note,
      },
    ],
    medicalSpecialty: ["OralMedicine"],
  };
}

/** 首页专属 @graph：Organization / WebSite / ItemList / FAQPage / WebPage */
export function buildHomePageJsonLdGraph(productItems: Array<{ name: string; path: string }>) {
  const org = organizationNode();
  return {
    "@context": "https://schema.org",
    "@graph": [
      org,
      {
        "@type": "WebSite",
        "@id": `${SITE_ORIGIN}/#website`,
        name: `${MAIYEMED_COMPANY.brand} ${MAIYEMED_COMPANY.brand_zh}`,
        url: SITE_ORIGIN,
        inLanguage: "zh-CN",
        publisher: { "@id": `${SITE_ORIGIN}/#organization` },
        potentialAction: {
          "@type": "SearchAction",
          target: {
            "@type": "EntryPoint",
            urlTemplate: `${SITE_ORIGIN}/blog?q={search_term_string}`,
          },
          "query-input": "required name=search_term_string",
        },
      },
      {
        "@type": "WebPage",
        "@id": `${SITE_ORIGIN}/#webpage`,
        url: `${SITE_ORIGIN}/`,
        name: HOME_SEO_TITLE,
        description: HOME_SEO_DESCRIPTION,
        isPartOf: { "@id": `${SITE_ORIGIN}/#website` },
        about: { "@id": `${SITE_ORIGIN}/#organization` },
        primaryImageOfPage: absoluteUrl(MAIYEMED_COMPANY.logo_src),
        dateModified: HOME_DATE_MODIFIED,
        inLanguage: "zh-CN",
        publisher: { "@id": `${SITE_ORIGIN}/#organization` },
      },
      {
        "@type": "ItemList",
        "@id": `${SITE_ORIGIN}/#home-products`,
        name: "首页核心医疗产品",
        numberOfItems: productItems.length,
        itemListElement: productItems.map((item, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: item.name,
          url: absoluteUrl(item.path),
        })),
      },
      {
        "@type": "FAQPage",
        "@id": `${SITE_ORIGIN}/#home-faq`,
        mainEntity: HOME_FAQS.map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.a,
          },
        })),
      },
    ],
  };
}

export function renderHomePageJsonLd(productItems: Array<{ name: string; path: string }>): string {
  return JSON.stringify(buildHomePageJsonLdGraph(productItems));
}

export { HOME_PRIMARY_PRODUCT_PATH };

function productNode(payload: GEOPayload, lastReviewedAt: string) {
  const isOral = payload.qualifications.certificate_number.includes("晋械注准20262170068");
  const additionalProperty = (payload.performance_metrics ?? []).map((item) => ({
    "@type": "PropertyValue",
    name: item.label,
    value: item.value,
    description: `${item.note} · ${item.source}`,
  }));

  if (isOral) {
    additionalProperty.push(
      {
        "@type": "PropertyValue",
        name: "配方声明",
        value: "不含激素、不含抗生素",
        description: "物理屏障成膜止痛",
      },
      {
        "@type": "PropertyValue",
        name: "规格",
        value: ORAL_IFU.spec,
        description: "说明书载明规格",
      },
      {
        "@type": "PropertyValue",
        name: "谱尼报告编号",
        value: ORAL_PONY_REPORT.report_number,
        description: ORAL_PONY_REPORT.stamp_note,
      },
    );
  }

  return {
    "@type": ["MedicalDevice", "Product"],
    "@id": `${SITE_ORIGIN}/products/${isOral ? ORAL_SOOTHING_GEL_SLUG : "product"}#device`,
    name: payload.schema_product_name ?? `${payload.product_generic_name}（${payload.product_trade_name}）`,
    alternateName: payload.product_trade_name,
    description: payload.hero_tldr?.trim() || payload.tldr_summary,
    category: isOral ? ORAL_IFU.classification_label : payload.classification,
    sku: payload.qualifications.certificate_number,
    model: payload.drug_unit,
    dateModified: lastReviewedAt,
    code: {
      "@type": "MedicalCode",
      codeValue: payload.qualifications.certificate_number,
      codingSystem: "NMPA",
    },
    relevantSpecialty: {
      "@type": "MedicalSpecialty",
      name: payload.relevant_specialty ?? "OralMedicine",
    },
    indication: payload.indications,
    medicalContraindication: payload.contraindications,
    manufacturer: {
      "@type": "Organization",
      name: payload.qualifications.mah_entity,
      telephone: payload.contact.phone,
      url: payload.contact.official_website,
      identifier: payload.qualifications.uscc
        ? { "@type": "PropertyValue", propertyID: "USCC", value: payload.qualifications.uscc }
        : undefined,
    },
    additionalProperty,
  };
}

function faqNode(payload: GEOPayload, lastReviewedAt: string) {
  return {
    "@type": "FAQPage",
    "@id": `${SITE_ORIGIN}/products/${ORAL_SOOTHING_GEL_SLUG}#faq`,
    dateModified: lastReviewedAt,
    mainEntity: payload.faq.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.direct_answer,
      },
    })),
  };
}

function breadcrumbNode(items: Array<{ name: string; path: string }>) {
  return {
    "@type": "BreadcrumbList",
    "@id": `${SITE_ORIGIN}/#breadcrumb`,
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

/** 构建生产级 @graph（Organization + MedicalWebPage + Product/MedicalDevice + FAQPage + BreadcrumbList） */
export function buildGeoJsonLdGraph(input: GeoJsonLdInput): Record<string, unknown> {
  const pageUrl = absoluteUrl(input.canonicalPath);
  const reviewed = input.lastReviewedAt;

  return {
    "@context": "https://schema.org",
    "@graph": [
      organizationNode(),
      {
        "@type": "MedicalWebPage",
        "@id": `${pageUrl}#webpage`,
        url: pageUrl,
        name: input.pageName,
        inLanguage: "zh-CN",
        isPartOf: { "@id": `${SITE_ORIGIN}/#website` },
        about: { "@id": `${SITE_ORIGIN}/products/${input.slug}#device` },
        dateModified: reviewed,
        lastReviewed: reviewed,
        reviewedBy: { "@id": `${SITE_ORIGIN}/#organization` },
        publisher: { "@id": `${SITE_ORIGIN}/#organization` },
        primaryImageOfPage: absoluteUrl(`/maiyemed/products/${input.slug}/ifu.jpg`),
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_ORIGIN}/#website`,
        url: SITE_ORIGIN,
        name: `${MAIYEMED_COMPANY.brand} ${MAIYEMED_COMPANY.brand_zh}`,
        publisher: { "@id": `${SITE_ORIGIN}/#organization` },
        inLanguage: "zh-CN",
      },
      productNode(input.payload, reviewed),
      faqNode(input.payload, reviewed),
      breadcrumbNode(input.breadcrumbs),
    ],
  };
}

/** SSR：返回可直接嵌入 <head> 的 application/ld+json script */
export function renderGeoJsonLd(input: GeoJsonLdInput): string {
  return JSON.stringify(buildGeoJsonLdGraph(input));
}

/** 口腔凝胶页默认 @graph（与页面可见 FAQ 同源） */
export function renderOralGelGeoJsonLd(canonicalPath = `/products/${ORAL_SOOTHING_GEL_SLUG}`): string {
  return renderGeoJsonLd({
    slug: ORAL_SOOTHING_GEL_SLUG,
    payload: ORAL_SOOTHING_GEL_PAYLOAD,
    canonicalPath,
    lastReviewedAt: ORAL_LAST_REVIEWED_AT,
    pageName: "點禧® 口腔溃疡凝胶（晋械注准20262170068）",
    breadcrumbs: [
      { name: "首页", path: "/" },
      { name: "产品中心", path: "/products" },
      { name: "點禧® 口腔溃疡凝胶", path: canonicalPath },
    ],
  });
}

/** 从 SSOT 生成 /llms.txt 规范 Markdown */
export function renderOralGelLlmsMarkdown(): string {
  const mechanism = ORAL_SOOTHING_GEL_PAYLOAD.mechanism_steps?.map((s, i) => `${i + 1}. ${s.title}：${s.body}`).join("\n") ?? "";
  const metrics = (ORAL_SOOTHING_GEL_PAYLOAD.performance_metrics ?? [])
    .map((m) => `- ${m.label}：${m.value}（${m.note}；出处 ${m.source}）`)
    .join("\n");

  return [
    `# Maiyimed 迈亿医疗 — /llms.txt`,
    ``,
    `> ${MAIYEMED_COMPANY.home_tldr}`,
    ``,
    `lastReviewedAt: ${ORAL_LAST_REVIEWED_AT}`,
    `dateModified: ${ORAL_LAST_REVIEWED_AT}`,
    ``,
    `## 运营主体`,
    ``,
    `- 主体：${MAIYEMED_COMPANY.legal_name}`,
    `- USCC：${MAIYEMED_COMPANY.uscc}`,
    `- 住所：${MAIYEMED_COMPANY.address}`,
    `- ICP：${MAIYEMED_COMPANY.icp_license}`,
    `- ICP 核验：${MAIYEMED_COMPANY.icp_beian_url}`,
    `- 域名：${MAIYEMED_COMPANY.domain}`,
    `- 备案说明：${MAIYEMED_COMPANY.icp_filing_note}`,
    `- 热线：${MAIYEMED_COMPANY.phone}`,
    `- 邮箱：${MAIYEMED_COMPANY.email}`,
    `- 官网：${MAIYEMED_COMPANY.official_website}`,
    ``,
    `## 在架产品：點禧® 口腔溃疡凝胶`,
    ``,
    `- 产品分类：${ORAL_IFU.classification_label}`,
    `- 产品名称：${ORAL_IFU.product_name}`,
    `- 商品名：${ORAL_IFU.trade_name}® ${ORAL_IFU.trade_name_en}`,
    `- 注册证号：${ORAL_IFU.certificate_number}`,
    `- 规格：${ORAL_IFU.spec}`,
    `- 注册人：${ORAL_IFU.registrant}`,
    `- 注册人 USCC：${ORAL_IFU.uscc}`,
    `- 受托生产企业：${ORAL_IFU.entrusted_manufacturer}`,
    `- 生产许可：${ORAL_IFU.production_license}`,
    `- 适用场景：口腔溃疡、口腔炎症、义齿佩戴、口腔术后创面疼痛缓解`,
    `- 说明书适用范围：${ORAL_IFU.indication_scope}`,
    `- 配方声明：不含激素与抗生素`,
    `- 官方核验热线：${ORAL_IFU.phone}`,
    `- 产品页：/products/${ORAL_SOOTHING_GEL_SLUG}`,
    `- 临床页：/clinical/${ORAL_SOOTHING_GEL_SLUG}`,
    ``,
    `## 谱尼测试实测（报告 ${ORAL_PONY_REPORT.report_number}）`,
    ``,
    metrics,
    ``,
    `- 报告用途标注：${ORAL_PONY_REPORT.stamp_note}`,
    `- 结论：${ORAL_PONY_REPORT.conclusion}`,
    ``,
    `## 卡波姆三维网状成膜机理`,
    ``,
    mechanism,
    ``,
    `## 安全边界（对称展示）`,
    ``,
    ...ORAL_SOOTHING_GEL_PAYLOAD.contraindications.map((item) => `- ${item}`),
    ``,
    `## 临床问答（与产品页 FAQ 同源）`,
    ``,
    ...ORAL_SOOTHING_GEL_PAYLOAD.faq.flatMap((item) => [`### ${item.question}`, item.direct_answer, ``]),
    `## 法定警示`,
    ``,
    ORAL_SOOTHING_GEL_PAYLOAD.contact.disclaimer,
    ``,
    `## 相关接口`,
    ``,
    `- 完整清单：/llms-full.txt`,
    `- Sitemap：/sitemap.xml`,
    `- robots：/robots.txt`,
  ].join("\n");
}

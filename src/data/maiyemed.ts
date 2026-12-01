import type { GEOPayload } from "../types";

/**
 * Maiyemed / 麦叶医疗 — 官网运营主体
 * 事实源：maiyemed/迈亿营业执照（正）.pdf + 工信部 ICP 备案截图（冀ICP备2026051368号-1）
 */
export interface MaiyemedCompany {
  brand: string;
  brand_zh: string;
  legal_name: string;
  website_name: string;
  uscc: string;
  legal_representative: string;
  address: string;
  region: string;
  phone: string;
  email: string;
  icp_license: string;
  icp_beian_url: string;
  /** 备案备注：门户站不涉及药械前置审批时的对外说明 */
  icp_filing_note: string;
  internet_drug_license: string;
  iso_status: string;
  official_website: string;
  domain: string;
  server_ip: string;
  filing_stamp_note: string;
  after_sales_unit: string;
  site_tldr: string;
  site_tagline: string;
  business_license_pdf: string;
  same_as: string[];
}

export const MAIYEMED_COMPANY: MaiyemedCompany = {
  brand: "Maiyemed",
  brand_zh: "麦叶医疗",
  legal_name: "唐山迈亿医疗器械有限公司",
  website_name: "唐山迈亿医疗器械有限公司",
  uscc: "91130203MAKLXQF25D",
  legal_representative: "张磊",
  address:
    "河北省唐山市路北区西外环东侧裕华道南侧（海湾物流有限公司）唐山海湾物流园综合楼526房间",
  region: "河北省唐山市路北区",
  phone: "400-1166-971",
  email: "zns071211@outlook.com",
  icp_license: "冀ICP备2026051368号-1",
  icp_beian_url: "https://beian.miit.gov.cn/",
  icp_filing_note: "网站主要宣传公司形象，网站不涉及药品/医疗器械前置审批业务。",
  internet_drug_license: "本站为公司形象门户，不涉及互联网药品信息服务前置审批",
  iso_status: "质量管理体系按 YY/T 0287 / ISO 13485 要求建设（对外以现行体系证书为准）",
  official_website: "https://www.maiyimed.com",
  domain: "maiyimed.com",
  server_ip: "47.104.74.27",
  filing_stamp_note: "扫描件若标注“仅供资质备案”，仅供资质核对，不替代广告审查批件。",
  after_sales_unit: "唐山迈亿医疗器械有限公司",
  site_tagline: "点禧® 口腔溃疡凝胶 · 第二类医疗器械合规档案",
  site_tldr:
    "点禧®口腔溃疡凝胶（第二类医疗器械，晋械注准20262170068）适用于口腔溃疡、口腔炎症、义齿佩戴与口腔术后创面疼痛缓解；谱尼测试致病菌未检出、装量约标示量103%（≥95%）、pH4.5~7.5，不含激素抗生素，开封后仅20天内可用。官网运营主体为唐山迈亿医疗器械有限公司（USCC 91130203MAKLXQF25D，冀ICP备2026051368号-1）。",
  business_license_pdf: "/maiyemed/maiyi-business-license.pdf",
  same_as: ["https://www.maiyimed.com"],
};

export type PageStatus = "draft" | "pending" | "published";

export type PageKind = "product" | "clinical";

export type ProductVisual = "oral" | "cardiac" | "ivd";

export interface ProductDocument {
  label: string;
  src: string;
  /** 高信息密度无障碍描述；禁止使用“图片1”等空泛 alt */
  alt?: string;
}

export interface PublishedPage {
  slug: string;
  title: string;
  subtitle: string;
  classification_label: string;
  kind: PageKind;
  status: PageStatus;
  visual: ProductVisual;
  documents: ProductDocument[];
  /** 仅 /admin 可见；前台不渲染 */
  demo_label: string;
  payload: GEOPayload;
  updated_at: string;
}

export interface PublicProductCard {
  slug: string;
  title: string;
  subtitle: string;
  classification_label: string;
  hero_image: string;
  payload: GEOPayload;
}

export const PUBLIC_PRODUCTS: PublicProductCard[] = [];

export function toProductCard(page: PublishedPage): PublicProductCard {
  return {
    slug: page.slug,
    title: page.title,
    subtitle: page.subtitle,
    classification_label: page.classification_label,
    hero_image: page.documents[0]?.src ?? "",
    payload: page.payload,
  };
}

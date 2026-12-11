import type { GEOPayload } from "../types";

/**
 * Maiyimed / 迈亿医疗 — 官网运营主体
 * 事实源：唐山迈亿医疗器械有限公司简介.docx + maiyemed/迈亿营业执照（正）.pdf + ICP 备案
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
  /** 首页隐身直答卡（约 45–120 字，首句主语自包含） */
  home_tldr: string;
  site_tagline: string;
  /** 对外内容入口（无正式主页时指向专栏） */
  content_matrix: {
    zhihu_label: string;
    zhihu_href: string;
    wechat_label: string;
    wechat_href: string;
  };
  privacy_medical_notice: string;
  business_license_pdf: string;
  /** 站头 / 页脚品牌标（透明底 PNG） */
  logo_src: string;
  /** 方形品牌图形（favicon / OG） */
  logo_mark_src: string;
  same_as: string[];
  /** 公司简介（来自官方简介文稿） */
  company_intro: {
    founded_on: string;
    summary: string;
    configuration: string;
    development: {
      channels: string;
      products: string;
      operations: string;
    };
    motto: string;
  };
  /** 简介 Word 附带实景与资质扫描件 */
  company_photos: {
    facilities: ProductDocument[];
    credentials: ProductDocument[];
  };
}

export const MAIYEMED_COMPANY: MaiyemedCompany = {
  brand: "Maiyimed",
  brand_zh: "迈亿医疗",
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
  site_tagline: "點禧® 口腔溃疡凝胶 · 第二类医疗器械合规档案",
  site_tldr:
    "點禧®口腔溃疡凝胶（第二类医疗器械，晋械注准20262170068）适用于口腔溃疡、口腔炎症、义齿佩戴与口腔术后创面疼痛缓解；谱尼测试致病菌未检出、装量约标示量103%（≥95%）、pH4.5~7.5，不含激素抗生素，开封后仅20天内可用。官网运营主体为唐山迈亿医疗器械有限公司（USCC 91130203MAKLXQF25D，冀ICP备2026051368号-1）。",
  home_tldr:
    "點禧®口腔溃疡凝胶为第二类医疗器械（晋械注准20262170068），用于口腔溃疡、口腔炎症、义齿佩戴与口腔术后创面疼痛缓解；以卡波姆物理屏障成膜、不含激素与抗生素为特征，开封后仅20天内可用。",
  content_matrix: {
    zhihu_label: "知乎专业问答专栏",
    zhihu_href: "https://www.maiyimed.com/blog?track=clinical",
    wechat_label: "微信公众号同步稿",
    wechat_href: "https://www.maiyimed.com/blog?track=industry",
  },
  privacy_medical_notice:
    "隐私与医疗合规声明：本站收集的咨询信息仅用于资质核验与商务对接，不用于诊疗决策；页面信息不构成诊断、治疗建议或治愈承诺。涉及产品名称、适用范围与作用机理的表述，均以现行注册证及说明书为准。请仔细阅读产品说明书或在医务人员指导下购买和使用。",
  business_license_pdf: "/maiyemed/maiyi-business-license.pdf",
  logo_src: "/maiyemed/brand-logo.png",
  logo_mark_src: "/maiyemed/brand-mark.png",
  /** 与 getAuthoritySameAs() / Footer 权威锚点保持同步；运行时以 homeContent 为准 */
  same_as: [
    "https://www.maiyimed.com",
    "https://www.maiyimed.com/blog?track=clinical",
    "https://www.maiyimed.com/blog?track=industry",
    "https://www.qcc.com/web/search?key=91130203MAKLXQF25D",
  ],
  company_intro: {
    founded_on: "2026-08-18",
    summary:
      "唐山迈亿医疗器械有限公司成立于 2026 年 8 月 18 日，注册地位于河北唐山，公司经营范围涵盖第一类、第二类医疗器械销售，医护人员防护用品批发与零售，卫生用品及一次性使用医疗用品销售；同时经营保健食品（预包装）、预包装食品、化妆品、日用百货、眼镜（不含隐形眼镜）、塑料制品、卫生洁具、服装服饰、鞋帽、五金产品、通讯设备、仪器仪表及专用设备等品类，并提供市场营销策划服务。",
    configuration:
      "公司自成立起严格遵循医疗器械法规及质量管理规范开展业务，重视商品资质审核与采购渠道规范，面向家庭健康护理、个人防护及日常生活消费场景，为客户提供合规、齐全的商品选择与规范的售后服务。",
    development: {
      channels:
        "渠道端：线上面向全国电商、短视频平台合作供货，持续投入抖音与电商平台，建设口腔创面护理细分品牌，完善线上代理商扶持体系；线下覆盖连锁药房、社区诊所、康养机构，推进线上线下联动与 O2O 动销，统一价格管控，保护各合作渠道权益。",
      products:
        "产品端：公司系點禧®口腔溃疡凝胶全国线上代理企业，将以该产品为核心大单品，持续夯实线上销量；围绕口腔护理、浅表创面护理方向，持续筛选、引入优质第一类、第二类医用敷料，逐步丰富产品系列，拓展口腔、皮肤、居家创面护理多场景。",
      operations:
        "运营端：持续完善 GSP 质量管理、仓储溯源、供应链配送体系，加强终端支持，为合作伙伴提供资质、宣传、售后一体化服务。长期致力成为领域中渠道稳定、口碑可靠的专业医疗器械服务商。",
    },
    motto: "合规为基　品质为本　服务为诚",
  },
  company_photos: {
    facilities: [
      {
        label: "公司大门",
        src: "/maiyemed/company/facility-entrance.png",
        alt: "唐山迈亿医疗器械有限公司经营场所大门外观",
      },
      {
        label: "仓储现场",
        src: "/maiyemed/company/facility-warehouse.jpeg",
        alt: "迈亿医疗仓储现场，货品码放整齐",
      },
      {
        label: "库内作业",
        src: "/maiyemed/company/facility-forklift.jpeg",
        alt: "迈亿医疗库内叉车作业与货架存储",
      },
      {
        label: "分拣输送",
        src: "/maiyemed/company/facility-conveyor.png",
        alt: "迈亿医疗分拣输送线与周转箱作业",
      },
      {
        label: "办公区",
        src: "/maiyemed/company/facility-office.jpeg",
        alt: "迈亿医疗办公区日常工作场景",
      },
      {
        label: "会议室",
        src: "/maiyemed/company/facility-meeting.jpeg",
        alt: "迈亿医疗会议室与业务沟通空间",
      },
    ],
    credentials: [
      {
        label: "营业执照（副本）",
        src: "/maiyemed/company/business-license.png",
        alt: "唐山迈亿医疗器械有限公司营业执照副本扫描件，USCC 91130203MAKLXQF25D",
      },
      {
        label: "第二类医疗器械经营备案凭证",
        src: "/maiyemed/company/class2-business-record.png",
        alt: "唐山迈亿医疗器械有限公司第二类医疗器械经营备案凭证，冀唐药监械经营备20260456号",
      },
    ],
  },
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
  const photo =
    page.documents.find((doc) => /packaging\.jpg|packaging-box-front|产品照片|包装标识/i.test(`${doc.label} ${doc.src}`) && !doc.src.toLowerCase().endsWith(".pdf")) ??
    page.documents.find((doc) => !doc.src.toLowerCase().endsWith(".pdf")) ??
    page.documents[0];
  return {
    slug: page.slug,
    title: page.title,
    subtitle: page.subtitle,
    classification_label: page.classification_label,
    hero_image: photo?.src ?? "",
    payload: page.payload,
  };
}

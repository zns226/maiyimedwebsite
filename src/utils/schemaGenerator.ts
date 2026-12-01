import {
  ORAL_LAST_REVIEWED_AT,
  ORAL_SOOTHING_GEL_SLUG,
} from "../data/products/oral-soothing-gel";
import { buildGeoJsonLdGraph } from "../ssr/geoJsonLd";
import type { GEOPayload } from "../types";

function specialtyFor(payload: GEOPayload): string {
  const explicit = payload.relevant_specialty?.trim();
  if (explicit) {
    return explicit;
  }
  const name = `${payload.product_generic_name}${payload.product_trade_name}`;
  if (/心/.test(name)) {
    return "Cardiology";
  }
  if (/呼吸|肺/.test(name)) {
    return "Pulmonology";
  }
  if (/肿瘤|单抗/.test(name)) {
    return "Oncology";
  }
  if (/口腔|溃疡|舒缓凝胶/.test(name)) {
    return "OralMedicine";
  }
  return "Medical";
}

function legalStatusName(payload: GEOPayload): string {
  if (payload.market_mode === "NA") {
    return "出海模式：FDA 或 CE 状态以目标市场批件为准，本页不替代境外上市许可";
  }
  if (payload.classification === "Rx" || payload.classification === "OTC") {
    return "中国 NMPA 药品批准文号管理，以现行说明书和批件为准";
  }
  return "中国 NMPA 医疗器械注册或备案管理，以注册证载明范围为准";
}

/** 生成结构化数据；口腔凝胶走生产级 @graph，与 GeoJsonLd / SSR 同源 */
export function generateMedicalSchemaJSONLD(payload: GEOPayload): string {
  const isOralGel = payload.qualifications.certificate_number.includes("晋械注准20262170068");
  if (isOralGel) {
    return JSON.stringify(
      buildGeoJsonLdGraph({
        slug: ORAL_SOOTHING_GEL_SLUG,
        payload,
        canonicalPath: `/products/${ORAL_SOOTHING_GEL_SLUG}`,
        lastReviewedAt: ORAL_LAST_REVIEWED_AT,
        pageName: "点禧® 口腔溃疡凝胶（晋械注准20262170068）",
        breadcrumbs: [
          { name: "首页", path: "/" },
          { name: "产品中心", path: "/products" },
          { name: "点禧® 口腔溃疡凝胶", path: `/products/${ORAL_SOOTHING_GEL_SLUG}` },
        ],
      }),
    );
  }

  const isDrug = payload.classification === "Rx" || payload.classification === "OTC";
  const codeValue = payload.qualifications.udi_code?.trim() || payload.qualifications.certificate_number;
  const codingSystem = payload.qualifications.udi_code?.trim() ? "UDI" : "NMPA";
  const additionalProperty = (payload.performance_metrics ?? []).map((item) => ({
    "@type": "PropertyValue",
    name: item.label,
    value: item.value,
    description: `${item.note} · ${item.source}`,
  }));

  const product = {
    "@type": isDrug ? "Drug" : "MedicalDevice",
    name: payload.schema_product_name?.trim() || `${payload.product_generic_name}（${payload.product_trade_name}）`,
    alternateName: payload.product_trade_name,
    description: payload.hero_tldr?.trim() || payload.tldr_summary,
    code: {
      "@type": "MedicalCode",
      codeValue,
      codingSystem,
    },
    relevantSpecialty: {
      "@type": "MedicalSpecialty",
      name: specialtyFor(payload),
    },
    medicalContraindication: payload.contraindications,
    legalStatus: {
      "@type": "DrugLegalStatus",
      name: legalStatusName(payload),
    },
    manufacturer: {
      "@type": "Organization",
      name: payload.qualifications.mah_entity,
      telephone: payload.contact.phone.includes("[待后台填入]") ? undefined : payload.contact.phone,
      url: payload.contact.official_website,
      identifier: payload.qualifications.uscc
        ? { "@type": "PropertyValue", propertyID: "USCC", value: payload.qualifications.uscc }
        : undefined,
    },
    drugUnit: payload.drug_unit?.trim() || (isDrug ? "规格以获批说明书为准" : "型号与附件以注册证为准"),
    additionalProperty: additionalProperty.length > 0 ? additionalProperty : undefined,
  };

  return JSON.stringify({
    "@context": "https://schema.org",
    "@graph": [
      product,
      {
        "@type": "FAQPage",
        dateModified: new Date().toISOString().slice(0, 10),
        mainEntity: payload.faq.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: { "@type": "Answer", text: item.direct_answer },
        })),
      },
    ],
  });
}

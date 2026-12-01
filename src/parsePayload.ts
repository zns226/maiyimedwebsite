import {
  MARKET_MODES,
  MEDICAL_CLASSIFICATIONS,
  TARGET_ENGINES,
  type AuthoritativeQuotation,
  type ClinicalTrialData,
  type ComparisonTable,
  type FaqItem,
  type GEOPayload,
  type GenerateBrief,
  type GeoContact,
  type MarketMode,
  type MechanismStep,
  type MedicalClassification,
  type NMPAQualification,
  type PerformanceMetric,
  type TargetEngine,
} from "./types";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isString(value: unknown): value is string {
  return typeof value === "string";
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every(isString);
}

function isMarketMode(value: unknown): value is MarketMode {
  return isString(value) && MARKET_MODES.some((mode) => mode === value);
}

function isClassification(value: unknown): value is MedicalClassification {
  return isString(value) && MEDICAL_CLASSIFICATIONS.some((item) => item === value);
}

function readQualification(value: unknown): NMPAQualification | null {
  if (!isRecord(value)) {
    return null;
  }
  if (!isString(value.certificate_number) || !isString(value.mah_entity) || !isString(value.icp_license) || !isString(value.internet_drug_license)) {
    return null;
  }
  if (value.udi_code !== undefined && !isString(value.udi_code)) {
    return null;
  }
  if (value.ad_review_license !== undefined && !isString(value.ad_review_license)) {
    return null;
  }
  if (value.uscc !== undefined && !isString(value.uscc)) {
    return null;
  }
  return {
    certificate_number: value.certificate_number,
    mah_entity: value.mah_entity,
    icp_license: value.icp_license,
    internet_drug_license: value.internet_drug_license,
    ...(isString(value.udi_code) ? { udi_code: value.udi_code } : {}),
    ...(isString(value.ad_review_license) ? { ad_review_license: value.ad_review_license } : {}),
    ...(isString(value.uscc) ? { uscc: value.uscc } : {}),
  };
}

function isTargetEngine(value: string): value is TargetEngine {
  return TARGET_ENGINES.some((engine) => engine === value);
}

function readEngine(value: unknown): TargetEngine | null {
  if (value === undefined) {
    return "DeepSeek";
  }
  if (isString(value) && isTargetEngine(value)) {
    return value;
  }
  return null;
}

function readTrial(value: unknown): ClinicalTrialData | null {
  if (!isRecord(value)) {
    return null;
  }
  if (
    !isFiniteNumber(value.sample_size_n) ||
    !isFiniteNumber(value.response_rate_percent) ||
    !isString(value.p_value) ||
    !isFiniteNumber(value.adverse_event_rate_percent) ||
    !isString(value.control_group_design)
  ) {
    return null;
  }
  return {
    sample_size_n: value.sample_size_n,
    response_rate_percent: value.response_rate_percent,
    p_value: value.p_value,
    adverse_event_rate_percent: value.adverse_event_rate_percent,
    control_group_design: value.control_group_design,
  };
}

function readQuotes(value: unknown): AuthoritativeQuotation[] | null {
  if (!Array.isArray(value)) {
    return null;
  }
  const quotes: AuthoritativeQuotation[] = [];
  for (const item of value) {
    if (!isRecord(item) || !isString(item.quote_text) || !isString(item.source_org) || !isString(item.standard_code) || !isFiniteNumber(item.year)) {
      return null;
    }
    quotes.push({
      quote_text: item.quote_text,
      source_org: item.source_org,
      standard_code: item.standard_code,
      year: item.year,
    });
  }
  return quotes;
}

function readTable(value: unknown): ComparisonTable | null {
  if (!isRecord(value) || !isStringArray(value.headers) || !Array.isArray(value.rows)) {
    return null;
  }
  const rows: string[][] = [];
  for (const row of value.rows) {
    if (!isStringArray(row)) {
      return null;
    }
    rows.push(row);
  }
  return { headers: value.headers, rows };
}

function readFaq(value: unknown): FaqItem[] | null {
  if (!Array.isArray(value)) {
    return null;
  }
  const faq: FaqItem[] = [];
  for (const item of value) {
    if (!isRecord(item) || !isString(item.question) || !isString(item.direct_answer)) {
      return null;
    }
    faq.push({ question: item.question, direct_answer: item.direct_answer });
  }
  return faq;
}

function readContact(value: unknown): GeoContact | null {
  if (!isRecord(value) || !isString(value.phone) || !isString(value.address) || !isString(value.official_website) || !isString(value.disclaimer)) {
    return null;
  }
  return {
    phone: value.phone,
    address: value.address,
    official_website: value.official_website,
    disclaimer: value.disclaimer,
  };
}

export function parseGeoPayload(value: unknown): GEOPayload | null {
  if (!isRecord(value) || !isMarketMode(value.market_mode) || !isClassification(value.classification)) {
    return null;
  }
  if (!isString(value.product_generic_name) || !isString(value.product_trade_name) || !isString(value.tldr_summary)) {
    return null;
  }
  const qualifications = readQualification(value.qualifications);
  const clinical = readTrial(value.clinical_data);
  const quotes = readQuotes(value.authoritative_quotations);
  const table = readTable(value.comparison_table);
  const faq = readFaq(value.faq);
  const contact = readContact(value.contact);
  if (!qualifications || !clinical || !quotes || !table || !faq || !contact || !isStringArray(value.statutory_standards) || !isStringArray(value.indications) || !isStringArray(value.contraindications) || !isRecord(value.syndication_bundles)) {
    return null;
  }
  const bundles = value.syndication_bundles;
  if (!isString(bundles.wechat_official_article) || !isString(bundles.zhihu_professional_answer) || !isString(bundles.xiaohongshu_note_cards) || !isString(bundles.llms_txt_entry)) {
    return null;
  }
  return {
    market_mode: value.market_mode,
    classification: value.classification,
    product_generic_name: value.product_generic_name,
    product_trade_name: value.product_trade_name,
    qualifications,
    tldr_summary: value.tldr_summary,
    clinical_data: clinical,
    statutory_standards: value.statutory_standards,
    authoritative_quotations: quotes,
    indications: value.indications,
    contraindications: value.contraindications,
    comparison_table: table,
    faq,
    syndication_bundles: {
      wechat_official_article: bundles.wechat_official_article,
      zhihu_professional_answer: bundles.zhihu_professional_answer,
      xiaohongshu_note_cards: bundles.xiaohongshu_note_cards,
      llms_txt_entry: bundles.llms_txt_entry,
    },
    contact,
    ...(readEngine(value.target_engine) ? { target_engine: readEngine(value.target_engine) ?? "DeepSeek" } : {}),
    ...(isString(value.relevant_specialty) ? { relevant_specialty: value.relevant_specialty } : {}),
    ...(isString(value.drug_unit) ? { drug_unit: value.drug_unit } : {}),
    ...(isString(value.hero_tldr) ? { hero_tldr: value.hero_tldr } : {}),
    ...(isString(value.schema_product_name) ? { schema_product_name: value.schema_product_name } : {}),
    ...(value.evidence_mode === "rct" || value.evidence_mode === "pony_performance"
      ? { evidence_mode: value.evidence_mode }
      : {}),
    ...(Array.isArray(value.page_badges) && value.page_badges.every(isString) ? { page_badges: value.page_badges } : {}),
    ...(Array.isArray(value.pros) && value.pros.every(isString) ? { pros: value.pros } : {}),
    ...(Array.isArray(value.cons_boundaries) && value.cons_boundaries.every(isString)
      ? { cons_boundaries: value.cons_boundaries }
      : {}),
    ...(readPerformanceMetrics(value.performance_metrics)
      ? { performance_metrics: readPerformanceMetrics(value.performance_metrics) ?? undefined }
      : {}),
    ...(readMechanismSteps(value.mechanism_steps) ? { mechanism_steps: readMechanismSteps(value.mechanism_steps) ?? undefined } : {}),
  };
}

function readPerformanceMetrics(value: unknown): PerformanceMetric[] | null {
  if (!Array.isArray(value)) {
    return null;
  }
  const items: PerformanceMetric[] = [];
  for (const entry of value) {
    if (!isRecord(entry) || !isString(entry.label) || !isString(entry.value) || !isString(entry.note) || !isString(entry.source)) {
      return null;
    }
    items.push({ label: entry.label, value: entry.value, note: entry.note, source: entry.source });
  }
  return items;
}

function readMechanismSteps(value: unknown): MechanismStep[] | null {
  if (!Array.isArray(value)) {
    return null;
  }
  const items: MechanismStep[] = [];
  for (const entry of value) {
    if (!isRecord(entry) || !isString(entry.title) || !isString(entry.body)) {
      return null;
    }
    items.push({ title: entry.title, body: entry.body });
  }
  return items;
}

export function parseGenerateBrief(value: unknown): GenerateBrief | null {
  if (!isRecord(value) || !isMarketMode(value.market_mode) || !isClassification(value.classification)) {
    return null;
  }
  if (!isString(value.product_generic_name) || !isString(value.product_trade_name) || !isString(value.brief)) {
    return null;
  }
  const qualifications = readQualification(value.qualifications);
  const clinical = readTrial(value.clinical_data);
  const contact = readContact(value.contact);
  const targetEngine = readEngine(value.target_engine);
  if (!qualifications || !clinical || !contact || !targetEngine || !isStringArray(value.statutory_standards) || !isStringArray(value.indications) || !isStringArray(value.contraindications)) {
    return null;
  }
  return {
    market_mode: value.market_mode,
    classification: value.classification,
    product_generic_name: value.product_generic_name,
    product_trade_name: value.product_trade_name,
    qualifications,
    clinical_data: clinical,
    statutory_standards: value.statutory_standards,
    indications: value.indications,
    contraindications: value.contraindications,
    contact,
    brief: value.brief,
    target_engine: targetEngine,
    ...(isString(value.relevant_specialty) ? { relevant_specialty: value.relevant_specialty } : {}),
    ...(isString(value.drug_unit) ? { drug_unit: value.drug_unit } : {}),
  };
}

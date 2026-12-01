export const MEDICAL_CLASSIFICATIONS = [
  "Class_I",
  "Class_II",
  "Class_III",
  "Rx",
  "OTC",
  "IVD",
  "CrossBorder",
] as const;

export type MedicalClassification = (typeof MEDICAL_CLASSIFICATIONS)[number];

export const MARKET_MODES = ["CN", "NA"] as const;

export type MarketMode = (typeof MARKET_MODES)[number];

export const TARGET_ENGINES = ["DeepSeek", "TencentYuanbao", "Doubao", "Kimi", "BaiduHealth"] as const;

export type TargetEngine = (typeof TARGET_ENGINES)[number];

export interface NMPAQualification {
  certificate_number: string;
  udi_code?: string;
  mah_entity: string;
  icp_license: string;
  internet_drug_license: string;
  ad_review_license?: string;
  uscc?: string;
}

export interface ClinicalTrialData {
  sample_size_n: number;
  response_rate_percent: number;
  p_value: string;
  adverse_event_rate_percent: number;
  control_group_design: string;
}

export interface AuthoritativeQuotation {
  quote_text: string;
  source_org: string;
  standard_code: string;
  year: number;
}

export interface ComparisonTable {
  headers: string[];
  rows: string[][];
}

export interface FaqItem {
  question: string;
  direct_answer: string;
}

export interface SyndicationBundles {
  wechat_official_article: string;
  zhihu_professional_answer: string;
  xiaohongshu_note_cards: string;
  llms_txt_entry: string;
}

export interface GeoContact {
  phone: string;
  address: string;
  official_website: string;
  disclaimer: string;
}

export interface PerformanceMetric {
  label: string;
  value: string;
  note: string;
  source: string;
}

export interface MechanismStep {
  title: string;
  body: string;
}

export interface GEOPayload {
  market_mode: MarketMode;
  classification: MedicalClassification;
  product_generic_name: string;
  product_trade_name: string;
  qualifications: NMPAQualification;
  tldr_summary: string;
  clinical_data: ClinicalTrialData;
  statutory_standards: string[];
  authoritative_quotations: AuthoritativeQuotation[];
  indications: string[];
  contraindications: string[];
  comparison_table: ComparisonTable;
  faq: FaqItem[];
  syndication_bundles: SyndicationBundles;
  contact: GeoContact;
  target_engine?: TargetEngine;
  relevant_specialty?: string;
  drug_unit?: string;
  /** 首屏长直答（可超过审计用 tldr_summary 长度） */
  hero_tldr?: string;
  schema_product_name?: string;
  page_badges?: string[];
  performance_metrics?: PerformanceMetric[];
  mechanism_steps?: MechanismStep[];
  pros?: string[];
  cons_boundaries?: string[];
  evidence_mode?: "rct" | "pony_performance";
}

export interface GenerateBrief {
  market_mode: MarketMode;
  classification: MedicalClassification;
  product_generic_name: string;
  product_trade_name: string;
  qualifications: NMPAQualification;
  clinical_data: ClinicalTrialData;
  statutory_standards: string[];
  indications: string[];
  contraindications: string[];
  contact: GeoContact;
  brief: string;
  target_engine: TargetEngine;
  relevant_specialty?: string;
  drug_unit?: string;
}

export type AuditStatus = "PASS" | "WARN" | "FAIL";

export type AuditGrade = "S" | "A" | "B" | "C";

export interface AuditDimension {
  score: number;
  max_score: number;
  status: AuditStatus;
  diagnosis: string;
}

export interface GeoAuditReport {
  total_score: number;
  grade: AuditGrade;
  dimensions: Record<string, AuditDimension>;
}

import { keywordDensity, scoreEngines, type EngineScoreRow } from "./aeoScore";
import { loadAuditRules } from "./auditRules";
import { ORAL_SOOTHING_GEL_PAYLOAD } from "./data/products/oral-soothing-gel";
import { evaluateGEOReadiness, GEO_NAP_ANCHORS } from "./geoAuditor";
import { evaluateNapLock } from "./napLock";
import { auditServedPages, type SeoAuditResult } from "./seoPageAudit";
import { renderLlmsIndex, renderProductPage, renderRobotsTxt, renderSitemapXml } from "./ssr/publicSite";
import type { GEOPayload, GeoAuditReport } from "./types";

export interface AeoAuditResult {
  keyword_density_pct: number;
  nap_locked: boolean;
  engines: EngineScoreRow[];
}

export interface PublishedAuditReport {
  ran_at: string;
  passed: boolean;
  pass_score: number;
  product_path: string;
  certificate_number: string;
  geo: GeoAuditReport;
  aeo: AeoAuditResult;
  seo: SeoAuditResult;
}

export function auditPayload(payload: GEOPayload): { geo: GeoAuditReport; aeo: AeoAuditResult } {
  const geo = evaluateGEOReadiness(payload);
  return {
    geo,
    aeo: {
      keyword_density_pct: keywordDensity(payload),
      nap_locked: evaluateNapLock(payload).locked,
      engines: scoreEngines(payload, geo),
    },
  };
}

/** 对服务器此刻实际输出的页面打分，不依赖有没有人打开后台。 */
export function buildPublishedAuditReport(): PublishedAuditReport {
  const rules = loadAuditRules();
  const payload = ORAL_SOOTHING_GEL_PAYLOAD;
  const scored = auditPayload(payload);
  const productPath = rules.product_path;
  const html = renderProductPage(productPath.replace(/^\/products\//, "")) ?? "";
  const seo = auditServedPages({
    html,
    sitemapXml: renderSitemapXml(),
    llms: renderLlmsIndex(),
    robots: renderRobotsTxt(),
    productPath,
    certificateNumber: GEO_NAP_ANCHORS.certificate_number,
    bannedTerms: rules.banned_terms,
  });
  const passed = scored.geo.total_score >= rules.pass_score && seo.ok;
  return {
    ran_at: new Date().toISOString(),
    passed,
    pass_score: rules.pass_score,
    product_path: productPath,
    certificate_number: payload.qualifications.certificate_number,
    geo: scored.geo,
    aeo: scored.aeo,
    seo,
  };
}

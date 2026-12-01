/**
 * GEO 准备度审计入口（后台可视化与 CLI 门禁同源评分）
 * 实现见 src/geoAuditScore.ts；构建前门禁见 scripts/geo-audit.ts（npm run geo:audit）
 */
export {
  analyzeKeywordDensities,
  checkNapLock,
  evaluateGEOReadiness,
  GEO_NAP_ANCHORS,
} from "./geoAuditScore";

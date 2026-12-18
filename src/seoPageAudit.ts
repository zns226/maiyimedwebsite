export interface SeoCheck {
  id: string;
  ok: boolean;
  detail: string;
}

export interface SeoAuditResult {
  ok: boolean;
  checks: SeoCheck[];
  banned: string[];
}

export interface SeoAuditInput {
  html: string;
  sitemapXml: string;
  llms: string;
  robots: string;
  productPath: string;
  certificateNumber: string;
  bannedTerms: readonly string[];
}

function check(id: string, ok: boolean, detail: string): SeoCheck {
  return { id, ok, detail };
}

export function auditServedPages(input: SeoAuditInput): SeoAuditResult {
  const title = input.html.match(/<title>([^<]*)<\/title>/i)?.[1]?.trim() ?? "";
  const canonical = input.html.match(/rel="canonical"[^>]*href="([^"]+)"/i)?.[1]
    ?? input.html.match(/href="([^"]+)"[^>]*rel="canonical"/i)?.[1]
    ?? "";
  const checks: SeoCheck[] = [
    check("title", title.length > 0, title.length > 0 ? title : "页面没有 title"),
    check("canonical", canonical.includes(input.productPath), canonical || "页面没有 canonical"),
    check("json_ld", input.html.includes("application/ld+json"), input.html.includes("application/ld+json") ? "页面含结构化数据" : "页面没有 JSON-LD"),
    check(
      "certificate",
      input.certificateNumber.length > 0 && input.html.includes(input.certificateNumber),
      input.certificateNumber || "缺少证号",
    ),
    check("sitemap_product", input.sitemapXml.includes(input.productPath), input.productPath),
    check("sitemap_llms", input.sitemapXml.includes("/llms.txt"), "/llms.txt"),
    check("robots_sitemap", /sitemap/i.test(input.robots), "robots.txt 应指向 sitemap"),
    check(
      "llms_certificate",
      input.certificateNumber.length > 0 && input.llms.includes(input.certificateNumber),
      "llms.txt 应含证号",
    ),
  ];
  const banned = input.bannedTerms.filter((term) => term && input.html.includes(term));
  if (banned.length) {
    checks.push(check("banned_terms", false, banned.join("、")));
  }
  return {
    ok: checks.every((item) => item.ok) && banned.length === 0,
    checks,
    banned,
  };
}

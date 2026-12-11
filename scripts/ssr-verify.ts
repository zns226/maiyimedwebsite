/**
 * SSR 验收：curl 核心路由，断言 h1 / table / blockquote / JSON-LD / NAP / ICP。
 * 需本地已启动：npm run dev（默认 http://127.0.0.1:5173）
 */
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { HOME_FAQS, HOME_SEO_TITLE, getAuthoritySameAs } from "../src/data/homeContent";
import { MAIYEMED_COMPANY } from "../src/data/maiyemed";
import { GEO_NAP_ANCHORS } from "../src/geoAuditor";

const BASE = process.env.SSR_VERIFY_BASE ?? "http://127.0.0.1:5173";

interface Check {
  name: string;
  path: string;
  mustInclude: string[];
  /** 全量临床页标记：h1 + table + blockquote + JSON-LD */
  clinicalMarkers?: boolean;
  /** 轻量标记：h1 + JSON-LD */
  lightMarkers?: boolean;
}

const CHECKS: Check[] = [
  {
    name: "首页",
    path: "/",
    mustInclude: [
      MAIYEMED_COMPANY.icp_license,
      "beian.miit.gov.cn",
      MAIYEMED_COMPANY.uscc,
      HOME_SEO_TITLE,
      GEO_NAP_ANCHORS.certificate_number,
      "application/ld+json",
      "@graph",
      HOME_FAQS[0].a,
      HOME_FAQS[4].a,
      ...getAuthoritySameAs(),
      MAIYEMED_COMPANY.home_tldr.slice(0, 24),
    ],
    lightMarkers: true,
  },
  {
    name: "专栏索引",
    path: "/blog",
    mustInclude: ["产品科普与产业标准", "blog-q", "产品临床科普"],
    lightMarkers: true,
  },
  {
    name: "产品页 oral-soothing-gel",
    path: "/products/oral-soothing-gel",
    mustInclude: [
      GEO_NAP_ANCHORS.certificate_number,
      GEO_NAP_ANCHORS.fill_percent,
      GEO_NAP_ANCHORS.ph_range,
      GEO_NAP_ANCHORS.open_window,
      GEO_NAP_ANCHORS.phone,
      "application/ld+json",
    ],
    clinicalMarkers: true,
  },
  {
    name: "临床页 oral-soothing-gel",
    path: "/clinical/oral-soothing-gel",
    mustInclude: [
      GEO_NAP_ANCHORS.certificate_number,
      GEO_NAP_ANCHORS.phone,
      "application/ld+json",
    ],
    clinicalMarkers: true,
  },
  {
    name: "公司简介",
    path: "/about",
    mustInclude: [
      MAIYEMED_COMPANY.icp_license,
      MAIYEMED_COMPANY.uscc,
      MAIYEMED_COMPANY.brand_zh,
      "公司概况",
      "公司实景",
      "公司资质",
      "business-license.png",
      "beian.miit.gov.cn",
    ],
  },
  {
    name: "llms.txt",
    path: "/llms.txt",
    mustInclude: [
      GEO_NAP_ANCHORS.certificate_number,
      GEO_NAP_ANCHORS.fill_percent,
      GEO_NAP_ANCHORS.ph_range,
      GEO_NAP_ANCHORS.open_window,
      GEO_NAP_ANCHORS.phone,
      "dateModified:",
      MAIYEMED_COMPANY.icp_license,
    ],
  },
  {
    name: "robots.txt",
    path: "/robots.txt",
    mustInclude: ["Sitemap:", "maiyimed.com"],
  },
  {
    name: "sitemap.xml",
    path: "/sitemap.xml",
    mustInclude: [
      "https://www.maiyimed.com/products/oral-soothing-gel",
      "https://www.maiyimed.com/llms.txt",
    ],
  },
];

async function fetchText(url: string): Promise<{ ok: boolean; status: number; body: string }> {
  try {
    const res = await fetch(url);
    const body = await res.text();
    return { ok: res.ok, status: res.status, body };
  } catch (error) {
    return {
      ok: false,
      status: 0,
      body: error instanceof Error ? error.message : String(error),
    };
  }
}

function hasClinicalMarkers(body: string): string[] {
  const missing: string[] = [];
  if (!/<h1[\s>]/i.test(body)) missing.push("<h1>");
  if (!/<table[\s>]/i.test(body)) missing.push("<table>");
  if (!/<blockquote[\s>]/i.test(body)) missing.push("<blockquote>");
  if (!/application\/ld\+json/i.test(body)) missing.push("JSON-LD");
  return missing;
}

function hasLightMarkers(body: string): string[] {
  const missing: string[] = [];
  if (!/<h1[\s>]/i.test(body)) missing.push("<h1>");
  if (!/application\/ld\+json/i.test(body)) missing.push("JSON-LD");
  return missing;
}

async function main(): Promise<number> {
  const scratch = mkdtempSync(path.join(tmpdir(), "maiyi-ssr-"));
  let failures = 0;

  console.log(`\nMaiyemed SSR 验收 · ${BASE}\n${"─".repeat(56)}`);

  const probe = await fetchText(BASE);
  if (!probe.ok && probe.status === 0) {
    console.error(`✗ 无法连接 ${BASE}（请先 npm run dev）`);
    console.error(`  ${probe.body}`);
    rmSync(scratch, { recursive: true, force: true });
    return 1;
  }

  for (const check of CHECKS) {
    const url = `${BASE}${check.path}`;
    const result = await fetchText(url);
    const file = path.join(scratch, check.path.replace(/[\\/]/g, "_") || "home");
    writeFileSync(file, result.body, "utf8");

    const problems: string[] = [];
    if (!result.ok) {
      problems.push(`HTTP ${result.status || "ERR"}`);
    }
    for (const needle of check.mustInclude) {
      if (!result.body.includes(needle)) {
        problems.push(`缺少「${needle}」`);
      }
    }
    if (check.clinicalMarkers) {
      problems.push(...hasClinicalMarkers(result.body).map((m) => `缺标记 ${m}`));
    }
    if (check.lightMarkers) {
      problems.push(...hasLightMarkers(result.body).map((m) => `缺标记 ${m}`));
    }

    if (problems.length) {
      failures += 1;
      console.log(`✗ ${check.name} (${check.path})`);
      problems.forEach((p) => console.log(`    - ${p}`));
    } else {
      console.log(`✓ ${check.name} (${check.path})`);
    }

    // 防止误读缓存：确认写入可读
    readFileSync(file, "utf8");
  }

  console.log("─".repeat(56));
  if (failures) {
    console.log(`SSR 验收 FAIL：${failures}/${CHECKS.length} 项未通过\n`);
  } else {
    console.log(`SSR 验收 PASS：${CHECKS.length}/${CHECKS.length}\n`);
  }

  rmSync(scratch, { recursive: true, force: true });
  return failures ? 1 : 0;
}

process.exit(await main());

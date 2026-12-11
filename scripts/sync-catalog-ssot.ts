/**
 * 将 oral-soothing-gel SSOT 文档 / 对比表 / 商品名同步进 catalog.json
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  ORAL_SOOTHING_GEL_DOCUMENTS,
  ORAL_SOOTHING_GEL_PAYLOAD,
  ORAL_SOOTHING_GEL_SLUG,
} from "../src/data/products/oral-soothing-gel";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const catalogPath = path.join(root, "src", "data", "sites", "catalog.json");

const catalog = JSON.parse(fs.readFileSync(catalogPath, "utf8")) as {
  products?: Array<Record<string, unknown>>;
  clinical?: Array<Record<string, unknown>>;
};

let synced = 0;
const collections = [catalog.products, catalog.clinical];
for (const collection of collections) {
  if (!collection) continue;
  for (const page of collection) {
    if (page.slug !== ORAL_SOOTHING_GEL_SLUG) continue;
    page.documents = ORAL_SOOTHING_GEL_DOCUMENTS.map((doc) => ({
      label: doc.label,
      src: doc.src,
      alt: doc.alt,
    }));
    const payload = page.payload as Record<string, unknown> | undefined;
    if (payload) {
      payload.comparison_table = ORAL_SOOTHING_GEL_PAYLOAD.comparison_table;
      payload.product_trade_name = ORAL_SOOTHING_GEL_PAYLOAD.product_trade_name;
    }
    if (typeof page.title === "string") {
      page.title = page.title.replaceAll("点禧", "點禧");
    }
    synced += 1;
  }
}

fs.writeFileSync(catalogPath, `${JSON.stringify(catalog, null, 2)}\n`, "utf8");
console.log(
  `synced ${synced} catalog entries; documents=${ORAL_SOOTHING_GEL_DOCUMENTS.length}`,
);

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { materialize } from "../materialize";
import { parseGeoPayload } from "../parsePayload";
import type { GEOPayload } from "../types";
import type { PublishedPage } from "./maiyemed";
import { MAIYEMED_CLINICAL_PAGES, MAIYEMED_PRESET_PAGES } from "./maiyemedPresets";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const sitesDir = path.join(rootDir, "src", "data", "sites");
const catalogPath = path.join(sitesDir, "catalog.json");

interface CatalogFile {
  products: PublishedPage[];
  clinical: PublishedPage[];
  updated_at: string;
}

let memoryCatalog: CatalogFile | null = null;

function ensureDir(): void {
  if (!existsSync(sitesDir)) {
    mkdirSync(sitesDir, { recursive: true });
  }
}

function seedCatalog(): CatalogFile {
  return {
    products: MAIYEMED_PRESET_PAGES.map((item) => ({
      ...item,
      payload: materialize(item.payload),
    })),
    clinical: MAIYEMED_CLINICAL_PAGES.map((item) => ({
      ...item,
      payload: materialize(item.payload),
    })),
    updated_at: new Date().toISOString(),
  };
}

function readCatalog(): CatalogFile {
  if (memoryCatalog) {
    return memoryCatalog;
  }
  ensureDir();
  if (!existsSync(catalogPath)) {
    const seeded = seedCatalog();
    try {
      writeFileSync(catalogPath, JSON.stringify(seeded, null, 2), "utf8");
    } catch {
      // Vercel 只读文件系统：回退内存
    }
    memoryCatalog = seeded;
    return seeded;
  }
  try {
    const raw = JSON.parse(readFileSync(catalogPath, "utf8")) as CatalogFile;
    memoryCatalog = raw;
    return raw;
  } catch {
    const seeded = seedCatalog();
    memoryCatalog = seeded;
    return seeded;
  }
}

function writeCatalog(catalog: CatalogFile): void {
  memoryCatalog = catalog;
  ensureDir();
  try {
    writeFileSync(catalogPath, JSON.stringify(catalog, null, 2), "utf8");
  } catch {
    // 只读环境仅保留内存
  }
}

export function listPublishedProducts(): PublishedPage[] {
  return readCatalog().products.filter((item) => item.status === "published");
}

export function listAllProducts(): PublishedPage[] {
  return readCatalog().products;
}

export function listPublishedClinical(): PublishedPage[] {
  return readCatalog().clinical.filter((item) => item.status === "published");
}

export function findPublishedProduct(slug: string): PublishedPage | undefined {
  return listPublishedProducts().find((item) => item.slug === slug);
}

export function findPublishedClinical(slug: string): PublishedPage | undefined {
  return listPublishedClinical().find((item) => item.slug === slug);
}

export function publishPayload(input: {
  slug: string;
  title?: string;
  kind?: "product" | "clinical";
  payload: GEOPayload;
}): PublishedPage {
  const catalog = readCatalog();
  const ready = materialize(input.payload);
  const kind = input.kind ?? "product";
  const collection = kind === "clinical" ? catalog.clinical : catalog.products;
  const existing = collection.find((item) => item.slug === input.slug);
  const next: PublishedPage = {
    slug: input.slug,
    title: input.title ?? existing?.title ?? `${ready.product_trade_name} ${ready.product_generic_name}`,
    subtitle: existing?.subtitle ?? `${ready.qualifications.certificate_number}`,
    classification_label: existing?.classification_label ?? ready.classification,
    kind,
    status: "published",
    visual: existing?.visual ?? "oral",
    documents: existing?.documents ?? [],
    demo_label: existing?.demo_label ?? "",
    payload: ready,
    updated_at: new Date().toISOString(),
  };
  const filtered = collection.filter((item) => item.slug !== input.slug);
  filtered.unshift(next);
  if (kind === "clinical") {
    catalog.clinical = filtered;
  } else {
    catalog.products = filtered;
  }
  catalog.updated_at = next.updated_at;
  writeCatalog(catalog);

  const pagePath = path.join(sitesDir, `${kind}-${input.slug}.json`);
  try {
    writeFileSync(pagePath, JSON.stringify(next, null, 2), "utf8");
  } catch {
    // ignore readonly
  }
  return next;
}

export function parseAndPublish(body: unknown): PublishedPage | null {
  if (typeof body !== "object" || body === null) {
    return null;
  }
  const record = body as Record<string, unknown>;
  const payload = parseGeoPayload(record.payload ?? record);
  if (!payload) {
    return null;
  }
  const slug =
    typeof record.slug === "string" && record.slug.trim()
      ? record.slug.trim()
      : payload.product_trade_name
          .toLowerCase()
          .replace(/[^a-z0-9\u4e00-\u9fa5]+/gi, "-")
          .replace(/^-|-$/g, "") || "product";
  const kind = record.kind === "clinical" ? "clinical" : "product";
  const title = typeof record.title === "string" ? record.title : undefined;
  return publishPayload({ slug, title, kind, payload });
}

export function catalogUpdatedAt(): string {
  return readCatalog().updated_at;
}

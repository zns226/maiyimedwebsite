import type { GEOPayload } from "../../types";
import type { ProductDocument } from "../maiyemed";
import {
  ORAL_SOOTHING_GEL_DOCUMENTS,
  ORAL_SOOTHING_GEL_PAYLOAD,
  ORAL_SOOTHING_GEL_SLUG,
} from "./oral-soothing-gel";

export interface ProductSsotRecord {
  slug: string;
  payload: GEOPayload;
  documents: ProductDocument[];
  visual: "oral" | "cardiac" | "ivd";
}

/** 全站产品 SSOT 注册表：仅允许通过 slug 取数，禁止跨产品混挂 */
export const PRODUCT_SSOT: Record<string, ProductSsotRecord> = {
  [ORAL_SOOTHING_GEL_SLUG]: {
    slug: ORAL_SOOTHING_GEL_SLUG,
    payload: ORAL_SOOTHING_GEL_PAYLOAD,
    documents: [...ORAL_SOOTHING_GEL_DOCUMENTS],
    visual: "oral",
  },
};

export function getProductBySlug(slug: string): ProductSsotRecord | undefined {
  return PRODUCT_SSOT[slug];
}

export function listProductSlugs(): string[] {
  return Object.keys(PRODUCT_SSOT);
}

export * from "./oral-soothing-gel";

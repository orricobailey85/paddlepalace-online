import type { ShopifyProduct } from "@/lib/shopify";

export type Category = "rackets" | "court-gear" | "accessories";

export const CATEGORY_LABELS: Record<Category, string> = {
  rackets: "Rackets",
  "court-gear": "Court Gear",
  accessories: "Accessories",
};

export function categorize(p: ShopifyProduct): Category {
  const text = `${p.node.productType ?? ""} ${p.node.title}`.toLowerCase();
  if (/(racket|racquet|paddle|padel bat)/.test(text)) return "rackets";
  if (/(ball|net|court|floodlight|machine)/.test(text)) return "court-gear";
  return "accessories";
}

/** Official Rapid Padel branded products (by vendor). Everything else is curated. */
export function isOwnBrand(p: ShopifyProduct): boolean {
  return /rapid\s*padel/i.test(p.node.vendor ?? "");
}

export function splitCatalog(products: ShopifyProduct[]) {
  return {
    own: products.filter(isOwnBrand),
    curated: products.filter((p) => !isOwnBrand(p)),
  };
}

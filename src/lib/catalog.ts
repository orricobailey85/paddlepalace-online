import type { ShopifyProduct } from "@/lib/shopify";

/* ---------------------------------------------------------------- own brand */

export type OwnCategory =
  | "rackets"
  | "bags"
  | "grips"
  | "balls"
  | "care"
  | "performance"
  | "accessories"
  | "apparel";

export const OWN_CATEGORIES: { id: OwnCategory; label: string }[] = [
  { id: "rackets", label: "Rackets" },
  { id: "bags", label: "Bags" },
  { id: "grips", label: "Grips" },
  { id: "balls", label: "Balls" },
  { id: "care", label: "Cleaning & Care" },
  { id: "accessories", label: "Accessories" },
  { id: "apparel", label: "Apparel" },
  { id: "performance", label: "Performance Gear" },
];

export function categorizeOwn(p: ShopifyProduct): OwnCategory {
  const t = productText(p);
  if (/(racket|racquet|paddle|padel bat)/.test(t)) return "rackets";
  if (/(bag|backpack|holdall|case)/.test(t)) return "bags";
  if (/(grip|overgrip)/.test(t)) return "grips";
  if (/(ball|ball tube)/.test(t)) return "balls";
  if (/(clean|care|wipe|protector|protection|guard|tape|repair)/.test(t)) return "care";
  if (/(training|trainer|machine|net|performance|fitness|recovery)/.test(t)) return "performance";
  if (/(shirt|tee|t-shirt|short|hoodie|cap|sock|jacket|apparel|clothing|kit)/.test(t))
    return "apparel";
  return "accessories";
}

/* ------------------------------------------------------------ rapid dropped */

export type DroppedCategory =
  | "padel-gear"
  | "performance"
  | "court-essentials"
  | "tech"
  | "care"
  | "gifts";

export const DROPPED_CATEGORIES: { id: DroppedCategory; label: string }[] = [
  { id: "padel-gear", label: "Padel Gear" },
  { id: "performance", label: "Performance" },
  { id: "court-essentials", label: "Court Essentials" },
  { id: "tech", label: "Tech & Gadgets" },
  { id: "care", label: "Care & Maintenance" },
  { id: "gifts", label: "Gifts" },
];

export function categorizeDropped(p: ShopifyProduct): DroppedCategory {
  const t = productText(p);
  if (/(clean|care|maintenance|wipe|protector tape|repair)/.test(t)) return "care";
  if (/(sensor|smart|watch|tracker|camera|gadget|tech|speaker)/.test(t)) return "tech";
  if (/(gift|bundle|voucher|set)/.test(t)) return "gifts";
  if (/(net|court|floodlight|bench|scoreboard|machine)/.test(t)) return "court-essentials";
  if (/(training|fitness|band|agility|recovery|performance|shoe)/.test(t)) return "performance";
  if (/(racket|racquet|paddle|ball|grip|bag|glove)/.test(t)) return "padel-gear";
  return "padel-gear";
}

/** Recently added drops — the newest slice of the curated catalogue. */
export function isNewDrop(p: ShopifyProduct, all: ShopifyProduct[]): boolean {
  return all.slice(0, 3).some((x) => x.node.id === p.node.id);
}

/* ---------------------------------------------------------------- shared */

function productText(p: ShopifyProduct) {
  return `${p.node.productType ?? ""} ${p.node.title} ${p.node.description ?? ""}`.toLowerCase();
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

export type SortKey = "featured" | "price-asc" | "price-desc" | "az";

export const SORT_OPTIONS: { id: SortKey; label: string }[] = [
  { id: "featured", label: "Featured" },
  { id: "price-asc", label: "Price: low to high" },
  { id: "price-desc", label: "Price: high to low" },
  { id: "az", label: "Alphabetical" },
];

export function sortProducts(items: ShopifyProduct[], key: SortKey): ShopifyProduct[] {
  const price = (p: ShopifyProduct) => Number(p.node.priceRange.minVariantPrice.amount);
  const copy = [...items];
  switch (key) {
    case "price-asc":
      return copy.sort((a, b) => price(a) - price(b));
    case "price-desc":
      return copy.sort((a, b) => price(b) - price(a));
    case "az":
      return copy.sort((a, b) => a.node.title.localeCompare(b.node.title));
    default:
      return copy;
  }
}

export function searchProducts(items: ShopifyProduct[], query: string): ShopifyProduct[] {
  const q = query.trim().toLowerCase();
  if (!q) return items;
  return items.filter((p) => productText(p).includes(q) || (p.node.vendor ?? "").toLowerCase().includes(q));
}

/* legacy helpers kept for existing imports */
export type Category = "rackets" | "court-gear" | "accessories";
export const CATEGORY_LABELS: Record<Category, string> = {
  rackets: "Rackets",
  "court-gear": "Court Gear",
  accessories: "Accessories",
};
export function categorize(p: ShopifyProduct): Category {
  const t = productText(p);
  if (/(racket|racquet|paddle|padel bat)/.test(t)) return "rackets";
  if (/(ball|net|court|floodlight|machine)/.test(t)) return "court-gear";
  return "accessories";
}

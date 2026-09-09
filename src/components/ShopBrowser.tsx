import { useMemo, useState } from "react";
import { Search, CircleDot, BriefcaseBusiness, Grip, Circle, Sparkles, Shapes, Shirt, Gauge } from "lucide-react";
import { ProductCard } from "@/components/ProductCard";
import { EmptyState, ProductGridSkeleton } from "@/components/ProductGrid";
import { SORT_OPTIONS, searchProducts, sortProducts, type SortKey } from "@/lib/catalog";
import type { ShopifyProduct } from "@/lib/shopify";

export function ShopBrowser<T extends string>({
  products,
  isLoading,
  categories,
  categorize,
  showVendor = false,
  emptyTitle,
  emptyCopy,
  badgeFor,
  premiumCategories = false,
}: {
  products: ShopifyProduct[];
  isLoading?: boolean;
  categories: { id: T; label: string }[];
  categorize: (p: ShopifyProduct) => T;
  showVendor?: boolean;
  emptyTitle: string;
  emptyCopy: string;
  badgeFor?: (p: ShopifyProduct) => string | null;
  premiumCategories?: boolean;
}) {
  const [active, setActive] = useState<T | "all">("all");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortKey>("featured");

  const counts = useMemo(() => {
    const map = new Map<string, number>();
    for (const p of products) {
      const c = categorize(p);
      map.set(c, (map.get(c) ?? 0) + 1);
    }
    return map;
  }, [products, categorize]);

  const visible = useMemo(() => {
    const scoped = active === "all" ? products : products.filter((p) => categorize(p) === active);
    return sortProducts(searchProducts(scoped, query), sort);
  }, [products, active, query, sort, categorize]);

  if (isLoading) return <ProductGridSkeleton />;
  if (products.length === 0) return <EmptyState title={emptyTitle} copy={emptyCopy} />;

  return (
    <div>
      <div className={premiumCategories ? "grid gap-3 border-b border-border pb-8 sm:grid-cols-2 lg:grid-cols-4" : "flex flex-wrap gap-2 border-b border-border pb-6"}>
        <CategoryChip active={active === "all"} onClick={() => setActive("all")}>
          All ({products.length})
        </CategoryChip>
        {categories.map((c) => {
          const Icon = categoryIcon(c.id);
          return premiumCategories ? (
            <button
              key={c.id}
              onClick={() => setActive(c.id)}
              className={`group flex min-h-28 items-end justify-between border p-5 text-left transition-[border-color,background-color,transform] hover:-translate-y-0.5 ${active === c.id ? "border-accent bg-accent/10" : "border-border bg-card hover:border-accent/60"}`}
            >
              <span>
                <Icon className="mb-4 h-6 w-6 text-accent" />
                <span className="font-display text-sm font-extrabold uppercase">{c.label}</span>
              </span>
              <span className="text-eyebrow text-muted-foreground">{counts.get(c.id) ?? 0}</span>
            </button>
          ) : (
            <CategoryChip key={c.id} active={active === c.id} onClick={() => setActive(c.id)}>
              {c.label} ({counts.get(c.id) ?? 0})
            </CategoryChip>
          );
        })}
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <label className="flex w-full items-center gap-2 border border-border bg-card px-4 py-3 sm:max-w-xs">
          <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search products"
            className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
        </label>
        <div className="flex items-center gap-3">
          <span className="text-eyebrow shrink-0 text-muted-foreground">{visible.length} items</span>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortKey)}
            aria-label="Sort products"
            className="border border-border bg-card px-4 py-3 text-sm outline-none focus:border-accent"
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.id} value={o.id}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {visible.length === 0 ? (
        <div className="mt-10 border border-dashed p-16 text-center">
          <p className="text-eyebrow">No matches</p>
          <p className="mt-2 text-sm text-muted-foreground">Try another search or category.</p>
        </div>
      ) : (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((p) => (
            <div key={p.node.id} className="relative">
              {badgeFor?.(p) ? (
                <span className="absolute left-0 top-0 z-10 bg-accent px-3 py-1 font-display text-[0.65rem] font-extrabold uppercase tracking-widest text-accent-foreground">
                  {badgeFor(p)}
                </span>
              ) : null}
              <ProductCard product={p} showVendor={showVendor} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function categoryIcon(id: string) {
  if (id === "rackets") return CircleDot;
  if (id === "bags") return BriefcaseBusiness;
  if (id === "grips") return Grip;
  if (id === "balls") return Circle;
  if (id === "care") return Sparkles;
  if (id === "apparel") return Shirt;
  if (id === "performance") return Gauge;
  return Shapes;
}

function CategoryChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`text-eyebrow border px-4 py-2 transition-colors ${
        active
          ? "border-accent bg-accent text-accent-foreground"
          : "border-border text-muted-foreground hover:border-foreground hover:text-foreground"
      }`}
    >
      {children}
    </button>
  );
}

export function ProductRail({
  title,
  eyebrow,
  items,
  showVendor = false,
}: {
  title: string;
  eyebrow?: string;
  items: ShopifyProduct[];
  showVendor?: boolean;
}) {
  if (items.length === 0) return null;
  return (
    <section className="mb-20">
      <div className="mb-8 border-b border-border pb-4">
        {eyebrow ? <span className="text-eyebrow text-accent">{eyebrow}</span> : null}
        <h2 className="mt-2 text-3xl uppercase md:text-4xl">{title}</h2>
      </div>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {items.slice(0, 3).map((p) => (
          <ProductCard key={p.node.id} product={p} showVendor={showVendor} />
        ))}
      </div>
    </section>
  );
}

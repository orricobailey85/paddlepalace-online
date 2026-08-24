import { ProductCard } from "@/components/ProductCard";
import { CATEGORY_LABELS, categorize, type Category } from "@/lib/catalog";
import type { ShopifyProduct } from "@/lib/shopify";

const ORDER: Category[] = ["rackets", "court-gear", "accessories"];

export function CategorySections({
  products,
  showVendor = false,
}: {
  products: ShopifyProduct[];
  showVendor?: boolean;
}) {
  return (
    <div className="space-y-24 md:space-y-32">
      {ORDER.map((cat) => {
        const items = products.filter((p) => categorize(p) === cat);
        if (items.length === 0) return null;
        return (
          <section key={cat} id={cat} className="scroll-mt-24">
            <div className="mb-10 flex items-end justify-between gap-4 border-b border-border pb-4">
              <h2 className="text-3xl uppercase md:text-4xl">{CATEGORY_LABELS[cat]}</h2>
              <span className="text-eyebrow shrink-0 text-muted-foreground">{items.length} items</span>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((product) => (
                <ProductCard key={product.node.id} product={product} showVendor={showVendor} />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}

export function ProductGridSkeleton() {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="h-96 animate-pulse bg-muted" />
      ))}
    </div>
  );
}

export function EmptyState({ title, copy }: { title: string; copy: string }) {
  return (
    <div className="border border-dashed p-16 text-center">
      <h2 className="text-2xl uppercase">{title}</h2>
      <p className="mx-auto mt-2 max-w-md text-muted-foreground">{copy}</p>
    </div>
  );
}

import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { ArrowLeft, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { SiteHeader, SiteFooter } from "@/components/SiteChrome";
import { useCartStore } from "@/stores/cartStore";
import { fetchProductByHandle, formatMoney } from "@/lib/shopify";

export const Route = createFileRoute("/product/$handle")({
  head: () => ({
    meta: [
      { title: "Product — The Paddle Place" },
      {
        name: "description",
        content: "Product details, specs and pricing for paddles and accessories.",
      },
      { property: "og:title", content: "Product — The Paddle Place" },
      {
        property: "og:description",
        content: "Product details, specs and pricing for paddles and accessories.",
      },
    ],
  }),
  component: ProductPage,
});

function ProductPage() {
  const { handle } = Route.useParams();
  const [variantIndex, setVariantIndex] = useState(0);
  const addItem = useCartStore((s) => s.addItem);
  const isLoading = useCartStore((s) => s.isLoading);

  const { data: product, isPending } = useQuery({
    queryKey: ["shopify-product", handle],
    queryFn: () => fetchProductByHandle(handle),
  });

  const node = product?.node;
  const variant = node?.variants.edges[variantIndex]?.node;
  const image = node?.images.edges[0]?.node;

  const handleAdd = async () => {
    if (!product || !variant) return;
    await addItem({
      product,
      variantId: variant.id,
      variantTitle: variant.title,
      price: variant.price,
      quantity: 1,
      selectedOptions: variant.selectedOptions || [],
    });
    toast.success(`${node?.title} added to your bag`, { position: "top-center" });
  };

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-5 py-12">
        <Link
          to="/"
          className="mb-8 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" /> Back to shop
        </Link>

        {isPending ? (
          <div className="grid gap-10 md:grid-cols-2">
            <div className="aspect-square animate-pulse rounded-xl bg-muted" />
            <div className="h-64 animate-pulse rounded-xl bg-muted" />
          </div>
        ) : !node ? (
          <div className="rounded-xl border border-dashed p-16 text-center">
            <h1 className="text-2xl">Product not found</h1>
            <p className="mt-2 text-muted-foreground">This item is no longer available.</p>
          </div>
        ) : (
          <div className="grid gap-10 md:grid-cols-2">
            <div className="aspect-square overflow-hidden rounded-xl bg-secondary">
              {image ? (
                <img
                  src={image.url}
                  alt={image.altText ?? node.title}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                  No image
                </div>
              )}
            </div>
            <div>
              {node.productType ? (
                <span className="text-eyebrow text-muted-foreground">{node.productType}</span>
              ) : null}
              <h1 className="mt-2 text-4xl md:text-5xl">{node.title}</h1>
              <p className="mt-4 font-display text-2xl font-extrabold">
                {variant
                  ? formatMoney(variant.price.amount, variant.price.currencyCode)
                  : formatMoney(
                      node.priceRange.minVariantPrice.amount,
                      node.priceRange.minVariantPrice.currencyCode,
                    )}
              </p>
              <p className="mt-6 whitespace-pre-line text-muted-foreground">{node.description}</p>

              {node.variants.edges.length > 1 && (
                <div className="mt-8">
                  <p className="text-eyebrow mb-3 text-muted-foreground">Options</p>
                  <div className="flex flex-wrap gap-2">
                    {node.variants.edges.map((v, i) => (
                      <Button
                        key={v.node.id}
                        variant={i === variantIndex ? "default" : "outline"}
                        size="sm"
                        disabled={!v.node.availableForSale}
                        onClick={() => setVariantIndex(i)}
                      >
                        {v.node.title}
                      </Button>
                    ))}
                  </div>
                </div>
              )}

              <Button
                variant="hero"
                size="lg"
                className="mt-8 w-full sm:w-auto"
                onClick={handleAdd}
                disabled={isLoading || !variant?.availableForSale}
              >
                {isLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : variant?.availableForSale ? (
                  "Add to bag"
                ) : (
                  "Sold out"
                )}
              </Button>
            </div>
          </div>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}

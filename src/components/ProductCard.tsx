import { Link } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useCartStore } from "@/stores/cartStore";
import { formatMoney, type ShopifyProduct } from "@/lib/shopify";

export function ProductCard({
  product,
  showVendor = false,
}: {
  product: ShopifyProduct;
  showVendor?: boolean;
}) {
  const addItem = useCartStore((state) => state.addItem);
  const isLoading = useCartStore((state) => state.isLoading);
  const node = product.node;
  const selectedVariant = node.variants.edges[0]?.node;
  const image = node.images.edges[0]?.node;

  const handleAddToCart = async () => {
    if (!selectedVariant) return;
    await addItem({
      product,
      variantId: selectedVariant.id,
      variantTitle: selectedVariant.title,
      price: selectedVariant.price,
      quantity: 1,
      selectedOptions: selectedVariant.selectedOptions || [],
    });
    toast.success(`${node.title} added to your cart`, { position: "top-center" });
  };

  return (
    <article className="group flex flex-col overflow-hidden border border-border bg-card transition-[box-shadow,border-color] duration-500 hover:border-accent/70 hover:shadow-glow">
      <Link
        to="/product/$handle"
        params={{ handle: node.handle }}
        className="block aspect-square overflow-hidden bg-secondary"
      >
        {image ? (
          <img
            src={image.url}
            alt={image.altText ?? node.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-sm text-muted-foreground">
            No image
          </div>
        )}
      </Link>
      <div className="flex flex-1 flex-col gap-2 p-6">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          {node.productType ? (
            <span className="text-eyebrow text-muted-foreground">{node.productType}</span>
          ) : null}
          {showVendor && node.vendor ? (
            <span className="text-eyebrow text-muted-foreground/70">{node.vendor}</span>
          ) : null}
        </div>
        <Link to="/product/$handle" params={{ handle: node.handle }}>
          <h3 className="font-display text-lg leading-tight font-extrabold uppercase">{node.title}</h3>
        </Link>
        <p className="line-clamp-2 text-sm text-muted-foreground">{node.description}</p>
        <p className="text-xs text-muted-foreground">
          {selectedVariant?.availableForSale
            ? "In stock · dispatched within 1 business day"
            : "Currently unavailable"}
        </p>
        <div className="mt-auto flex items-center justify-between gap-3 pt-4">
          <span className="font-display text-xl font-extrabold">
            {formatMoney(
              node.priceRange.minVariantPrice.amount,
              node.priceRange.minVariantPrice.currencyCode,
            )}
          </span>
          <Button
            variant="hero"
            size="sm"
            className="rounded-none"
            onClick={handleAddToCart}
            disabled={isLoading || !selectedVariant || !selectedVariant.availableForSale}
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : selectedVariant?.availableForSale ? (
              "Add to cart"
            ) : (
              "Sold out"
            )}
          </Button>
        </div>
      </div>
    </article>
  );
}

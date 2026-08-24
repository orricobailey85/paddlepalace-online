import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { fetchProducts, formatMoney } from "@/lib/shopify";

export function SearchDialog() {
  const [open, setOpen] = useState(false);
  const [term, setTerm] = useState("");

  const { data: products = [] } = useQuery({
    queryKey: ["shopify-products"],
    queryFn: () => fetchProducts(50),
    enabled: open,
  });

  const query = term.trim().toLowerCase();
  const results = query
    ? products.filter(
        (p) =>
          p.node.title.toLowerCase().includes(query) ||
          (p.node.productType ?? "").toLowerCase().includes(query),
      )
    : products.slice(0, 6);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button
          aria-label="Search products"
          className="grid h-9 w-9 shrink-0 place-items-center rounded-none border border-transparent transition-colors hover:border-border hover:bg-secondary"
        >
          <Search className="h-5 w-5" />
        </button>
      </DialogTrigger>
      <DialogContent className="max-w-xl rounded-none">
        <DialogHeader>
          <DialogTitle className="text-eyebrow">Search Rapid Padel</DialogTitle>
        </DialogHeader>
        <Input
          autoFocus
          value={term}
          onChange={(e) => setTerm(e.target.value)}
          placeholder="Rackets, grips, balls, court gear…"
          className="rounded-none"
        />
        <div className="max-h-80 space-y-1 overflow-y-auto">
          {results.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">No matches yet.</p>
          ) : (
            results.map((p) => (
              <Link
                key={p.node.id}
                to="/product/$handle"
                params={{ handle: p.node.handle }}
                onClick={() => setOpen(false)}
                className="flex items-center gap-3 p-2 transition-colors hover:bg-secondary"
              >
                <div className="h-12 w-12 shrink-0 overflow-hidden bg-secondary">
                  {p.node.images.edges[0]?.node ? (
                    <img
                      src={p.node.images.edges[0].node.url}
                      alt={p.node.title}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  ) : null}
                </div>
                <span className="min-w-0 flex-1 truncate text-sm font-medium">{p.node.title}</span>
                <span className="shrink-0 font-display text-sm font-extrabold">
                  {formatMoney(
                    p.node.priceRange.minVariantPrice.amount,
                    p.node.priceRange.minVariantPrice.currencyCode,
                  )}
                </span>
              </Link>
            ))
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

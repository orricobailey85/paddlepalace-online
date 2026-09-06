import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { fetchProducts, formatMoney } from "@/lib/shopify";
import { fetchActiveDrop, fetchApprovedPlayers, formatRand } from "@/lib/marketplace";
import { NAV_PAGES } from "@/lib/site-pages";

type Result = {
  key: string;
  group: string;
  title: string;
  meta?: string;
  image?: string | null;
  to: string;
  params?: Record<string, string>;
};

export function SearchDialog() {
  const [open, setOpen] = useState(false);
  const [term, setTerm] = useState("");

  const { data: products = [] } = useQuery({
    queryKey: ["shopify-products"],
    queryFn: () => fetchProducts(50),
    enabled: open,
  });
  const { data: players = [] } = useQuery({
    queryKey: ["approved-players"],
    queryFn: fetchApprovedPlayers,
    enabled: open,
  });
  const { data: drop } = useQuery({ queryKey: ["active-drop"], queryFn: fetchActiveDrop, enabled: open });

  const query = term.trim().toLowerCase();

  const productResults: Result[] = products
    .filter(
      (p) =>
        !query ||
        p.node.title.toLowerCase().includes(query) ||
        (p.node.productType ?? "").toLowerCase().includes(query) ||
        (p.node.vendor ?? "").toLowerCase().includes(query),
    )
    .slice(0, 6)
    .map((p) => ({
      key: `product-${p.node.id}`,
      group: "Products",
      title: p.node.title,
      meta: formatMoney(
        p.node.priceRange.minVariantPrice.amount,
        p.node.priceRange.minVariantPrice.currencyCode,
      ),
      image: p.node.images.edges[0]?.node?.url ?? null,
      to: "/product/$handle",
      params: { handle: p.node.handle },
    }));

  const playerResults: Result[] = players
    .filter(
      (p) =>
        !query ||
        p.full_name.toLowerCase().includes(query) ||
        p.skill_level.toLowerCase().includes(query) ||
        p.playing_style.toLowerCase().includes(query) ||
        (p.provinces?.name ?? "").toLowerCase().includes(query) ||
        p.player_areas.some((a) => (a.areas?.name ?? "").toLowerCase().includes(query)),
    )
    .slice(0, 5)
    .map((p) => ({
      key: `player-${p.id}`,
      group: "Players",
      title: p.full_name,
      meta: `${p.skill_level} · ${formatRand(p.rate)}`,
      to: "/rapid-earn/players/$playerId",
      params: { playerId: p.id },
    }));

  const dropResults: Result[] = (drop?.drop_products ?? [])
    .filter((p) => !query || p.name.toLowerCase().includes(query))
    .slice(0, 5)
    .map((p) => ({
      key: `drop-${p.id}`,
      group: "Rapid drops",
      title: p.name,
      meta: formatRand(Number(p.price)),
      image: p.image_url,
      to: "/rapid-dropped",
    }));

  const pageResults: Result[] = NAV_PAGES.filter(
    (p) => query && (p.label.toLowerCase().includes(query) || p.keywords.some((k) => k.includes(query))),
  )
    .slice(0, 5)
    .map((p) => ({ key: `page-${p.to}`, group: "Pages", title: p.label, meta: p.description, to: p.to }));

  const results = [...playerResults, ...productResults, ...dropResults, ...pageResults];

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button
          aria-label="Search Rapid Padel"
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
          placeholder="Players, rackets, drops, pages…"
          className="rounded-none"
        />
        <div className="max-h-96 space-y-1 overflow-y-auto">
          {results.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">No matches yet.</p>
          ) : (
            results.map((r, i) => (
              <div key={r.key}>
                {(i === 0 || results[i - 1]!.group !== r.group) && (
                  <p className="px-2 pb-1 pt-3 text-[0.65rem] uppercase tracking-widest text-muted-foreground">
                    {r.group}
                  </p>
                )}
                <Link
                  to={r.to}
                  params={r.params as never}
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-3 p-2 transition-colors hover:bg-secondary"
                >
                  {r.image !== undefined ? (
                    <div className="h-12 w-12 shrink-0 overflow-hidden bg-secondary">
                      {r.image ? (
                        <img src={r.image} alt={r.title} loading="lazy" className="h-full w-full object-cover" />
                      ) : null}
                    </div>
                  ) : null}
                  <span className="min-w-0 flex-1 truncate text-sm font-medium">{r.title}</span>
                  {r.meta ? (
                    <span className="shrink-0 truncate text-xs text-muted-foreground">{r.meta}</span>
                  ) : null}
                </Link>
              </div>
            ))
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

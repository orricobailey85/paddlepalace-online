import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteHeader, SiteFooter } from "@/components/SiteChrome";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About Us — Rapid Padel" },
      {
        name: "description",
        content:
          "Rapid Padel is a modern padel brand: our own official gear plus a curated selection of quality third-party padel products.",
      },
      { property: "og:title", content: "About Us — Rapid Padel" },
      {
        property: "og:description",
        content: "A modern padel brand built for players — official gear plus curated picks.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AboutPage,
});

function AboutPage() {
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-5 py-20 md:py-28">
        <span className="text-eyebrow text-muted-foreground">About us</span>
        <h1 className="mt-3 text-4xl uppercase md:text-6xl">Built for players</h1>
        <div className="mt-8 space-y-5 text-muted-foreground">
          <p>
            Rapid Padel is a modern padel brand for players who care how the ball comes off the face.
            We design our own gear and we hunt down the rest — so you never have to shop across five
            sites to kit yourself out.
          </p>
          <p>
            <strong className="text-foreground">RapidPadel Products</strong> is our own line: rackets,
            bags, grips, clothing and accessories carrying the Rapid Padel logo, developed and tested
            by us.
          </p>
          <p>
            <strong className="text-foreground">Rapid Dropped</strong> is our curated shelf: quality
            padel products from selected brands and suppliers that complement what we make. We keep
            the two clearly separated so you always know exactly what you are buying.
          </p>
        </div>
        <div className="mt-10 flex flex-wrap gap-3">
          <Button variant="hero" size="lg" className="rounded-none" asChild>
            <Link to="/rapidpadel-products">Shop RapidPadel Products</Link>
          </Button>
          <Button variant="outline" size="lg" className="rounded-none" asChild>
            <Link to="/rapid-dropped">Shop Rapid Dropped</Link>
          </Button>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

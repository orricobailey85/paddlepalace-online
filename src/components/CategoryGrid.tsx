from "@/assets/cat-rackets.jpg";
courtGearImg from "@/assets/cat-court-gear.jpg";
accessoriesImg from "@/assets/cat-accessories.jpg";
apparelImg from "@/assets/cat-apparel.jpg";

const CATEGORIES = [
  { title: "Rackets", href: "#rackets", image: "/img/cat-rackets.jpg" },
  { title: "Court Gear", href: "#court-gear", image: "/img/cat-court-gear.jpg" },
  { title: "Accessories", href: "#accessories", image: "/img/cat-accessories.jpg" },
  { title: "Apparel", href: "#apparel", image: "/img/cat-apparel.jpg" },
];

export function CategoryGrid() {
  return (
    <section className="mx-auto max-w-7xl px-5 py-20 md:py-28">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <h2 className="text-4xl uppercase md:text-5xl">Shop the game</h2>
        <p className="max-w-sm text-sm text-muted-foreground">
          Four ways in. Built for players who care how the ball comes off the face.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {CATEGORIES.map((cat) => (
          <a
            key={cat.title}
            href={cat.href}
            className="group relative block overflow-hidden bg-secondary"
          >
            <img
              src={cat.image}
              alt={`${cat.title} category`}
              loading="lazy"
              width={1024}
              height={1280}
              className="aspect-[4/5] w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-3 p-5">
              <span className="font-display text-lg font-extrabold uppercase tracking-tight text-white">
                {cat.title}
              </span>
              <span className="h-px w-8 bg-accent transition-all duration-300 group-hover:w-14" />
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}

import type { Metadata } from "next";
import { Faq } from "@/components/Faq";
import { ProductCard } from "@/components/ProductCard";
import { PaintingsGrid } from "./PaintingsGrid";
import { formatMoney, formatOptions, listedProducts, storeArtworks, type Artwork, type Product } from "@/lib/catalog";
import { lowestPrintPrice } from "@/lib/seo";
import { soldOriginals, withSold } from "@/lib/sold";

export const metadata: Metadata = {
  title: "Blacklight Art Prints, Paintings & Stickers",
  description:
    "Shop neon and blacklight paintings, Daylight and Blacklight art prints and stickers by Salida, Colorado artist Steve Knopf. " +
    `Original fluorescent acrylic paintings and prints from ${formatMoney(lowestPrintPrice)}.`,
  alternates: { canonical: "/store" },
  openGraph: { url: "/store", images: ["/assets/paintings/2023-24/open-collection-wall.jpg"] },
};

// Sections whose products are all hidden (see hiddenCategories in config/offers.ts) don't show.
const SECTIONS = [
  { id: "art", title: "Paintings & Prints" },
  { id: "stickers", title: "Stickers" },
  { id: "pins", title: "Bottle Cap Pins" },
].filter((s) => s.id === "art" || listedProducts.some((p) => p.category === s.id));

function artworkNote(a: Artwork) {
  const prices = formatOptions(a, "store").filter((o) => o.format !== "original").map((o) => o.price);
  const parts = [];
  if (prices.length) parts.push(`Prints from ${formatMoney(Math.min(...prices))}`);
  if (a.original) {
    parts.push(
      !a.original.available
        ? "Original sold"
        : a.original.price === null
          ? "Original available"
          : `Original ${formatMoney(a.original.price)}`,
    );
  }
  return parts.join(" · ");
}

function productNote(p: Product) {
  if (p.stock === 0) return "Sold out";
  const price = p.salePrice !== undefined ? `Sale ${formatMoney(p.salePrice)}` : formatMoney(p.price);
  return p.stock !== null && p.stock <= 5 ? `${price} · Only ${p.stock} left` : price;
}

export default async function StorePage() {
  const sold = await soldOriginals();
  const artworks = storeArtworks.map((a) => withSold(a, sold));
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-8">
      <h1 className="text-center text-5xl text-vibe">Store</h1>
      <p className="mx-auto mt-4 max-w-2xl text-center leading-relaxed text-mute">
        Original neon paintings and art prints by Steve Knopf, painted with fluorescent acrylics that come alive under
        blacklight. Most prints come in two versions, Daylight and Blacklight, plus stickers to spread the vibe.
      </p>
      <nav className="mt-6 flex flex-wrap justify-center gap-x-6 gap-y-2">
        {SECTIONS.map((s) => (
          <a key={s.id} href={`#${s.id}`} className="underline-offset-4 hover:text-vibe-bright hover:underline">
            {s.title}
          </a>
        ))}
        <a href="#faq" className="underline-offset-4 hover:text-vibe-bright hover:underline">
          Questions
        </a>
      </nav>

      {SECTIONS.map((s) => (
        <section key={s.id} id={s.id} className="scroll-mt-24 pt-14">
          <h2 className="mb-6 text-3xl">{s.title}</h2>
          {s.id === "art" ? (
            <PaintingsGrid
              cards={artworks.map((a) => ({
                slug: a.slug,
                title: a.title,
                image: a.images[0],
                note: artworkNote(a),
                hasPrints: a.printSizes.length > 0,
                hasOriginal: a.original?.available === true,
              }))}
            />
          ) : (
            <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 lg:grid-cols-3">
              {listedProducts
                .filter((p) => p.category === s.id)
                .map((p) => (
                  <ProductCard key={p.slug} href={`/store/${p.slug}`} image={p.images[0]} title={p.title} note={productNote(p)} />
                ))}
            </div>
          )}
        </section>
      ))}

      <Faq />
    </div>
  );
}

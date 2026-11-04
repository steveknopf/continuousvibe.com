import type { MetadataRoute } from "next";
import { listedProducts, portfolioItems, storeArtworks } from "@/lib/catalog";
import { absolute } from "@/lib/seo";

/** Every public page, for Google and Bing. Checkout and offer pages are left out (they're noindex). */
export default function sitemap(): MetadataRoute.Sitemap {
  const page = (path: string, priority: number, images?: string[]) => ({
    url: absolute(path),
    changeFrequency: "weekly" as const,
    priority,
    ...(images && { images: images.map(absolute) }),
  });
  return [
    page("/", 1),
    page("/store", 0.9),
    page("/portfolio", 0.8),
    page("/bio", 0.7),
    page("/neon-parties", 0.6),
    page("/contact", 0.6),
    page("/policies", 0.3),
    ...storeArtworks.map((a) => page(`/store/${a.slug}`, 0.8, a.images.slice(0, 2).map((i) => i.src))),
    ...listedProducts.map((p) => page(`/store/${p.slug}`, 0.5, [p.images[0].src])),
    ...portfolioItems()
      .filter((i) => !i.forSale)
      .map((i) => page(`/portfolio/${i.slug}`, 0.4, [i.image.src])),
  ];
}

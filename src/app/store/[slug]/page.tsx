import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { ArtworkDetail } from "@/components/ArtworkDetail";
import { ProductDetail } from "@/components/ProductDetail";
import { formatOptions, getArtwork, getProduct, inStore, isListed, listedProducts, storeArtworks } from "@/lib/catalog";
import { soldOriginals, withSold } from "@/lib/sold";
import { artworkPageSchema, artworkTitle, jsonLd, productPageSchema, productTitle } from "@/lib/seo";

export function generateStaticParams() {
  return [...storeArtworks, ...listedProducts].map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/store/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const artwork = withSold(getArtwork(slug), await soldOriginals());
  const product = artwork ? undefined : getProduct(slug);
  const item = artwork ?? product;
  if (!item) return {};
  const path = `/store/${slug}`;
  return {
    title: artwork ? artworkTitle(artwork) : productTitle(product!),
    description: item.description[0],
    alternates: { canonical: path },
    openGraph: { url: path, images: [item.images[0].src] },
  };
}

export default async function StoreItemPage({ params }: PageProps<"/store/[slug]">) {
  const { slug } = await params;
  const artwork = withSold(getArtwork(slug), await soldOriginals());
  // Paintings that aren't for sale have their own portfolio page; old store links go there.
  if (artwork && !inStore(artwork)) redirect(`/portfolio/${artwork.slug}`);
  if (artwork)
    return (
      <>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(artworkPageSchema(artwork)) }} />
        <ArtworkDetail artwork={artwork} options={formatOptions(artwork, "store")} mode="store" />
      </>
    );
  const product = getProduct(slug);
  // Products taken out of the store send old links back to the store.
  if (product && !isListed(product)) redirect("/store");
  if (product)
    return (
      <>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(productPageSchema(product)) }} />
        <ProductDetail product={product} />
      </>
    );
  notFound();
}

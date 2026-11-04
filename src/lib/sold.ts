import "server-only";
import { cacheLife, cacheTag, revalidateTag } from "next/cache";
import Stripe from "stripe";
import { artworks, getArtwork, type Artwork } from "@/lib/catalog";
import type { Receipt } from "@/lib/orders";
import { stripe } from "@/lib/stripe";

// Original paintings mark themselves sold after payment. The site's files can't change once it's live,
// so each sale is kept in Stripe as a product with a fixed id ("original_heart"), visible under Product
// catalog in the Stripe dashboard. To put a painting back up for sale (say, after a refund), archive
// that product in Stripe; the site picks it up within a minute.

const TAG = "sold-originals";

const productId = (slug: string) => `original_${slug}`;

const withOriginals = () => artworks.filter((a) => a.original?.available);

/** Slugs of the originals sold through the site, straight from Stripe. */
async function fetchSold(): Promise<string[]> {
  const ids = withOriginals().map((a) => productId(a.slug));
  if (!ids.length || !process.env.STRIPE_SECRET_KEY) return [];
  const { data } = await stripe().products.list({ ids, active: true, limit: 100 });
  return data.map((p) => p.id.slice("original_".length));
}

/** Sold originals for showing pages, cached and refreshed after each sale (or within a minute). */
export async function soldOriginals(): Promise<string[]> {
  "use cache";
  cacheTag(TAG);
  cacheLife("minutes");
  try {
    return await fetchSold();
  } catch (err) {
    console.error("Couldn't load sold originals", err);
    return [];
  }
}

/** The artwork with its original marked sold when it has sold. */
export function withSold<A extends Artwork | undefined>(a: A, sold: string[]): A {
  return a?.original && sold.includes(a.slug) ? { ...a, original: { ...a.original, available: false } } : a;
}

/** Which of these originals have sold, checked in Stripe directly (not the cache) before taking an order. */
export async function soldNow(slugs: string[]) {
  if (!slugs.length) return [];
  const sold = await fetchSold();
  return slugs.filter((s) => sold.includes(s));
}

/** Records the originals in a paid order as sold. Safe to call more than once. */
export async function markOriginalsSold(order: Receipt) {
  if (!order.id.startsWith("pi_")) return;
  const slugs = order.lines.filter((l) => l.format === "original" && l.slug).map((l) => l.slug!);
  if (!slugs.length) return;
  for (const slug of slugs) {
    const id = productId(slug);
    const fields = {
      name: `${getArtwork(slug)?.title ?? slug} (original, sold)`,
      metadata: { payment_intent: order.id, email: order.email },
    };
    try {
      await stripe().products.create({ id, ...fields });
    } catch (err) {
      // Sold before and put back up for sale: mark it sold again.
      if (!(err instanceof Stripe.errors.StripeInvalidRequestError) || err.code !== "resource_already_exists") throw err;
      await stripe().products.update(id, { ...fields, active: true });
    }
  }
  try {
    revalidateTag(TAG, "max");
  } catch {
    // Only allowed in route handlers; elsewhere the pages catch up within a minute.
  }
}

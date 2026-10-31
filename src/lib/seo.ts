import { printPrices, shipping, site } from "@/config/offers";
import {
  formatOptions,
  inStock,
  productPrice,
  type Artwork,
  type PortfolioItem,
  type Product,
} from "@/lib/catalog";
import { originalShipping } from "@/lib/shipping";

// Search engine helpers: page titles and the structured data (schema.org JSON-LD) that tells Google and
// AI tools what each page is. See https://schema.org and Google's Rich Results Test.

export const SITE_URL = (process.env.SITE_URL ?? "https://www.continuousvibe.com").replace(/\/$/, "");
export const absolute = (path: string) => SITE_URL + (path.startsWith("/") ? path : `/${path}`);

/** Google Business Profile (the review link without /review). */
export const GOOGLE_PROFILE = site.review.replace(/\/review$/, "");

export const PERSON_ID = `${SITE_URL}/#steve-knopf`;
export const BRAND_ID = `${SITE_URL}/#continuous-vibe`;

const SALIDA = {
  "@type": "Place",
  name: "Salida, Colorado",
  address: { "@type": "PostalAddress", addressLocality: "Salida", addressRegion: "CO", addressCountry: "US" },
};

/** Steve and Continuous Vibe as one identity, with every profile that belongs to them. */
export function identitySchema() {
  const sameAs = [site.instagram, site.facebook, site.youtube, GOOGLE_PROFILE];
  return [
    {
      "@type": "Person",
      "@id": PERSON_ID,
      name: site.artist,
      jobTitle: "Artist",
      description:
        "Psychedelic painter known for neon and fluorescent acrylic paintings that transform under blacklight.",
      url: absolute("/bio"),
      image: absolute("/assets/steve/steve-portrait-with-collection.jpg"),
      email: site.email,
      knowsAbout: ["Blacklight art", "Fluorescent acrylic painting", "Psychedelic art", "Live painting", "Murals"],
      homeLocation: SALIDA,
      brand: { "@id": BRAND_ID },
      sameAs,
    },
    {
      "@type": "Organization",
      "@id": BRAND_ID,
      name: site.name,
      url: SITE_URL,
      logo: absolute("/assets/cv-logo-trimmed.png"),
      email: site.email,
      founder: { "@id": PERSON_ID },
      foundingDate: "2021",
      address: SALIDA.address,
      sameAs,
    },
  ];
}

/** "Heart, Blacklight Art Print & Original Painting": what's on sale, in the words people search. */
export function artworkTitle(a: Artwork) {
  const prints = a.printSizes.length > 0;
  const original = a.original?.available === true;
  const kind =
    prints && original
      ? "Blacklight Art Print & Original Painting"
      : prints
        ? "Blacklight Art Print"
        : original
          ? "Original Blacklight Painting"
          : "Blacklight Painting";
  return `${a.title}, ${kind}`;
}

export function productTitle(p: Product) {
  return p.category === "stickers" && !/sticker/i.test(p.title) ? `${p.title} Sticker` : p.title;
}

/** Inches from "16\" x 20\"" or "3' x 4' 6\"" as [width, height]. */
function inches(size: string | null | undefined) {
  const dims = size?.split(/x/i).map((part) => {
    const ft = part.match(/(\d+(?:\.\d+)?)\s*'/)?.[1];
    const inch = part.match(/(\d+(?:\.\d+)?)\s*(?:"|”|in)/)?.[1];
    return Number(ft ?? 0) * 12 + Number(inch ?? (ft ? 0 : part.match(/\d+(?:\.\d+)?/)?.[0] ?? 0));
  });
  return dims?.length === 2 && dims.every((n) => n > 0) ? dims : null;
}

const year = (src: string) => src.match(/\/paintings\/(\d{4})/)?.[1];

function artworkSchema(a: { slug: string; title: string; images: { src: string }[]; description: string[] }, size?: string | null) {
  const dims = inches(size);
  return {
    "@type": "VisualArtwork",
    name: a.title,
    image: a.images.slice(0, 4).map((i) => absolute(i.src)),
    description: a.description.join(" ") || undefined,
    creator: { "@id": PERSON_ID },
    artform: "Painting",
    artMedium: "Fluorescent acrylic paint",
    artworkSurface: "Canvas",
    dateCreated: year(a.images[0].src),
    ...(dims && {
      width: { "@type": "Distance", name: `${dims[0]} in` },
      height: { "@type": "Distance", name: `${dims[1]} in` },
    }),
  };
}

/** US shipping for one item: the flat print rate, or an original's rate from its canvas size. */
const shippingDetails = (cents: number) => ({
  "@type": "OfferShippingDetails",
  shippingRate: { "@type": "MonetaryAmount", value: cents / 100, currency: "USD" },
  shippingDestination: { "@type": "DefinedRegion", addressCountry: "US" },
  deliveryTime: {
    "@type": "ShippingDeliveryTime",
    handlingTime: { "@type": "QuantitativeValue", minValue: 1, maxValue: 5, unitCode: "DAY" },
    transitTime: { "@type": "QuantitativeValue", minValue: 2, maxValue: 9, unitCode: "DAY" },
  },
});

/**
 * Prints: no returns, but a 30-day money-back guarantee and the buyer keeps the print. Everything else
 * (originals, stickers) is final sale.
 */
const printGuarantee = {
  "@type": "MerchantReturnPolicy",
  applicableCountry: "US",
  returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
  merchantReturnDays: 30,
  returnMethod: "https://schema.org/KeepProduct",
  returnFees: "https://schema.org/FreeReturn",
  refundType: "https://schema.org/FullRefund",
};
const finalSale = {
  "@type": "MerchantReturnPolicy",
  applicableCountry: "US",
  returnPolicyCategory: "https://schema.org/MerchantReturnNotPermitted",
};

function offer(
  path: string,
  price: number,
  available: boolean,
  name?: string,
  shippingCents = shipping.printsFlatRate,
  isPrint = false,
) {
  return {
    "@type": "Offer",
    name,
    url: absolute(path),
    price: (price / 100).toFixed(2),
    priceCurrency: "USD",
    availability: available ? "https://schema.org/InStock" : "https://schema.org/SoldOut",
    itemCondition: "https://schema.org/NewCondition",
    seller: { "@id": BRAND_ID },
    // Orders over the free-shipping line ship free, the same as at checkout.
    shippingDetails: shippingDetails(price >= shipping.freeOver ? 0 : shippingCents),
    hasMerchantReturnPolicy: isPrint ? printGuarantee : finalSale,
  };
}

const breadcrumbs = (trail: [string, string][]) => ({
  "@type": "BreadcrumbList",
  itemListElement: trail.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: absolute(path) })),
});

/** A painting's store page: the artwork, what's for sale, and where it sits in the site. */
export function artworkPageSchema(a: Artwork) {
  const path = `/store/${a.slug}`;
  const offers = formatOptions(a, "store")
    .filter((o) => !o.askForPrice)
    .map((o) =>
      o.format === "original"
        ? offer(path, o.price, o.available, o.label, originalShipping(a.original?.size))
        : offer(path, o.price, o.available, o.label, undefined, true),
    );
  return [
    {
      ...artworkSchema(a, a.original?.size),
      "@type": ["VisualArtwork", "Product"],
      "@id": absolute(path) + "#artwork",
      brand: { "@id": BRAND_ID },
      ...(offers.length && {
        offers:
          offers.length === 1
            ? offers[0]
            : {
                "@type": "AggregateOffer",
                priceCurrency: "USD",
                lowPrice: (Math.min(...offers.map((o) => Number(o.price)))).toFixed(2),
                highPrice: (Math.max(...offers.map((o) => Number(o.price)))).toFixed(2),
                offerCount: offers.length,
                offers,
              },
      }),
    },
    breadcrumbs([["Home", "/"], ["Store", "/store"], [a.title, path]]),
  ];
}

export function productPageSchema(p: Product) {
  const path = `/store/${p.slug}`;
  return [
    {
      "@type": "Product",
      "@id": absolute(path) + "#product",
      name: productTitle(p),
      image: p.images.map((i) => absolute(i.src)),
      description: p.description.join(" "),
      brand: { "@id": BRAND_ID },
      category: p.category === "stickers" ? "Vinyl sticker" : "Pin",
      offers: offer(path, productPrice(p), inStock(p)),
    },
    breadcrumbs([["Home", "/"], ["Store", "/store"], [p.title, path]]),
  ];
}

export function portfolioPageSchema(item: PortfolioItem) {
  const path = `/portfolio/${item.slug}`;
  return [
    { ...artworkSchema(item), "@id": absolute(path) + "#artwork" },
    breadcrumbs([["Home", "/"], ["Portfolio", "/portfolio"], [item.title, path]]),
  ];
}

/** The <script> body for a page's structured data. */
export function jsonLd(nodes: object[]) {
  return JSON.stringify({ "@context": "https://schema.org", "@graph": nodes }).replace(/</g, "\\u003c");
}

export const lowestPrintPrice = Math.min(...Object.values(printPrices));

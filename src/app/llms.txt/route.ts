import { FAQ } from "@/config/faq";
import { funnel, printPrices, shipping, site, stickerUpsell } from "@/config/offers";
import { formatMoney, listedProducts, productPrice, storeArtworks } from "@/lib/catalog";
import { absolute, GOOGLE_PROFILE } from "@/lib/seo";
import { soldOriginals, withSold } from "@/lib/sold";

// /llms.txt: a plain-text summary of the site for AI tools (https://llmstxt.org).

export async function GET() {
  const sold = await soldOriginals();
  const prints = Object.entries(printPrices)
    .map(([size, cents]) => `${size} ${formatMoney(cents)}`)
    .join(", ");
  const paintings = storeArtworks.map((original) => {
    const a = withSold(original, sold);
    const sale = [
      a.printSizes.length ? `prints ${a.printSizes.join(", ")}` : "",
      a.original?.available ? `original ${a.original.size ?? ""}`.trim() : "",
    ]
      .filter(Boolean)
      .join("; ");
    return `- [${a.title}](${absolute(`/store/${a.slug}`)}): ${sale}`;
  });
  const stickers = listedProducts
    .filter((p) => p.category === "stickers")
    .map((p) => `- [${p.title}](${absolute(`/store/${p.slug}`)}): ${formatMoney(productPrice(p))}`);

  const text = `# ${site.name}

> ${site.name} is the art of ${site.artist}, a psychedelic painter who makes neon and fluorescent acrylic paintings that transform under blacklight. Paintings are photographed in daylight and under blacklight, and most prints come in both versions. The site sells original paintings, Daylight and Blacklight art prints, and stickers, and takes commissions for paintings, murals and live painting at events.

## Key facts

- Artist: ${site.artist}
- Medium: fluorescent (UV-reactive) acrylic paint on canvas
- Based in: Salida, Colorado, USA
- Painting since: 2016
- Continuous Vibe started: 2021
- Studio: a converted school bus that has traveled the USA since November 2021
- Print guarantee: no returns, but if you're not happy with a print, get your money back within 30 days and keep the print. Original paintings and stickers are final sale
- Art prints: ${prints}. Most paintings come as a Daylight print and a Blacklight print.
- Offer on the Open collection: buy the Daylight print and get the Blacklight print ${Math.round(funnel.blacklightDiscount * 100)}% off.
- Stickers: single stickers listed below; the full sticker pack is ${formatMoney(stickerUpsell.price)} as an add-on after checkout.
- Shipping: US only. Prints and stickers ship for a flat ${formatMoney(shipping.printsFlatRate)}; orders over ${formatMoney(shipping.freeOver)} ship free. Allow up to 14 business days.
- Contact: ${site.email}
- Instagram: ${site.instagram}
- Facebook: ${site.facebook}
- YouTube: ${site.youtube}
- Google reviews: ${GOOGLE_PROFILE}

## Pages

- [Home](${absolute("/")}): the Open collection and the Daylight + Blacklight print offer
- [Store](${absolute("/store")}): paintings, prints and stickers
- [Portfolio](${absolute("/portfolio")}): every painting by year
- [Bio](${absolute("/bio")}): ${site.artist}'s story
- [Neon Parties](${absolute("/neon-parties")}): blacklight art shows with live painting and DJs
- [Contact](${absolute("/contact")}): commissions, murals and live painting
- [Policies](${absolute("/policies")}): shipping, returns, privacy and terms of sale

## Questions

${FAQ.map(({ q, a }) => `### ${q}\n\n${a}`).join("\n\n")}

## Paintings for sale

${paintings.join("\n")}

## Stickers

${stickers.join("\n")}
`;
  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}

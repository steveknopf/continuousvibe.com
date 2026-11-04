// Every price, offer and shipping rule on the site lives here (amounts in cents).
// Change a number here and the store, funnel pages and Stripe checkout all follow.

export const site = {
  name: "Continuous Vibe",
  artist: "Steve Knopf",
  email: "steve@continuousvibe.com",
  instagram: "https://www.instagram.com/continuousvibe/",
  youtube: "https://www.youtube.com/channel/UCsri5wVL9HWnKMkLW4KM2fA",
  facebook: "https://www.facebook.com/profile.php?id=61563599577929",
  /** Google review page, linked from the follow-up email. */
  review: "https://g.page/r/CavKcRuy-EKKEAE/review",
};

/**
 * Product categories taken out of the store for now. Their data and photos stay in
 * src/data/products.json; remove a category from this list to put it back on sale.
 */
export const hiddenCategories: string[] = ["pins"];

/** Regular store price of a print, by size. */
export const printPrices: Record<string, number> = {
  "5x7": 1800,
  "8x10": 3000,
  "8x8": 3000,
};

export const shipping = {
  countries: ["US"] as const,
  /** Prints and stickers: one flat rate per order. */
  printsFlatRate: 690,
  /** Orders at or above this subtotal ship free. */
  freeOver: 100000,
  /**
   * Originals are priced one by one from the canvas size, at USPS Ground Advantage retail prices for
   * Zone 7 (Salida to the East Coast, effective Oct 4, 2026), so the rate covers any US address.
   * See https://pe.usps.com/text/dmm300/Notice123.htm. Billable weight = the larger of the estimated
   * real weight and the dimensional weight (boxes over 1 cubic foot), plus the fees for long or big boxes.
   */
  originals: {
    /** Inches of padding added around the canvas on each side of the box (total, both sides). */
    boxPadding: 4,
    /** Box depth in inches (canvas plus padding). */
    boxDepth: 4,
    /** Estimated canvas weight in pounds per square inch, plus the packing materials. */
    poundsPerSqIn: 0.004,
    packingPounds: 2,
    /** USPS: dimensional weight = cubic inches / 166, only for boxes over 1,728 cubic inches. */
    dimDivisor: 166,
    dimOverCubicInches: 1728,
    /** Zone 7 price in cents for 1 lb, 2 lb, ... 40 lb. */
    pricePerPound: [
      1270, 1720, 1970, 2230, 2380, 2575, 2765, 2985, 3215, 3470, 3870, 4140, 4445, 4755, 4940, 5125, 5355, 5590,
      5685, 5825, 6770, 7430, 7860, 8200, 8530, 9340, 9665, 9940, 10210, 10480, 10735, 11000, 11240, 11495, 11755,
      11985, 12225, 12470, 12700, 12930,
    ],
    /** Fees added for a box longer than 22" / 30", and over 2 cubic feet. */
    over22Inches: 450,
    over30Inches: 1000,
    overTwoCubicFeet: 2100,
    /**
     * Boxes over 108" length + girth pay one flat oversized price. USPS takes nothing over 130"; the
     * paintings that big cost over $1,000 and ship free, so they go by another carrier at Steve's cost.
     */
    oversizedLengthGirth: 108,
    oversizedPrice: 27120,
  },
};

/**
 * The homepage funnel: buy the Daylight print, get the same print in Blacklight at a discount.
 * Homepage -> /print-pair/[slug] -> checkout -> sticker upsell -> review -> thank you.
 * Prices come from printPrices; prints ship at the normal flat rate.
 */
export const funnel = {
  /** Print sizes offered as a Daylight + Blacklight pair. */
  sizes: ["5x7", "8x10"],
  /** Share taken off the Blacklight print's regular price (0.5 = half off). */
  blacklightDiscount: 0.5,
};

/**
 * First offer after checkout, when the only print in the order is a single 5x7: swap it for the 8x10
 * of the same print at this price (the 8x10 replaces the 5x7). The version offer then follows the size
 * they end up with.
 */
export const sizeUpsell = { from: "5x7", to: "8x10", price: 2500 };

/**
 * One-click offer after checkout: the other lighting (Daylight/Blacklight) of a print they bought,
 * at this price per print size. Sizes not listed get no offer.
 */
export const versionUpsell: Record<string, number> = {
  "8x10": 2000,
  "5x7": 1000,
  "8x8": 2000,
};

/** One-click sticker pack offer shown after every checkout (store and funnel). */
export const stickerUpsell = {
  price: 700,
  /** The offer can only be accepted this long after the order is paid. */
  windowMinutes: 120,
};

import { funnel, printPrices, shipping } from "@/config/offers";
import { formatMoney } from "@/lib/catalog";

// Questions buyers ask, shown at the bottom of the store, labelled for Google (FAQPage) and listed in /llms.txt.

const sizes = Object.keys(printPrices);

export const FAQ: { q: string; a: string }[] = [
  {
    q: "What is blacklight art?",
    a: "Blacklight art is painted with fluorescent, UV-reactive paint. In normal light it looks like a bright, colorful painting. Under a blacklight (ultraviolet light) the colors glow and parts of the painting that were hard to see light up, so each piece has two looks.",
  },
  {
    q: "What's the difference between Daylight and Blacklight prints?",
    a: "Every painting is photographed twice: once in normal light and once glowing under a blacklight. The Daylight print shows the painting as it looks in a lit room, and the Blacklight print shows how it looks under blacklight. The prints themselves don't glow; they capture each look on paper, so you can see both sides of the painting in any light. Many people hang the pair side by side.",
  },
  {
    q: "What sizes do the prints come in?",
    a: `Art prints come in ${sizes.slice(0, -1).join(", ")} and ${sizes.at(-1)} inches (${Object.entries(printPrices)
      .map(([s, c]) => `${s} for ${formatMoney(c)}`)
      .join(", ")}). Square paintings are printed 8x8. Each original painting's canvas size is listed on its page.`,
  },
  {
    q: "Is there a deal on Daylight and Blacklight prints?",
    a: `Yes. For paintings in the Open collection, buy the Daylight print and get the Blacklight print ${Math.round(funnel.blacklightDiscount * 100)}% off.`,
  },
  {
    q: "Do I need a blacklight to hang an original painting?",
    a: "No. The originals are made to look great in everyday light. To see them glow, add an inexpensive UV blacklight, such as an LED blacklight bar or bulb, pointed at the painting in a darker room.",
  },
  {
    q: "How much is shipping and how long does it take?",
    a: `Orders ship within the US. Prints and stickers ship for a flat ${formatMoney(shipping.printsFlatRate)} per order, original paintings are priced by canvas size at checkout, and orders over ${formatMoney(shipping.freeOver)} ship free. Please allow up to 14 business days for your order to arrive.`,
  },
  {
    q: "Can I return a print?",
    a: "There are no returns, but every print comes with a 30-day guarantee: if you're not happy with it, get your money back within 30 days and keep the print. Just reply to your order email. Original paintings and stickers are final sale.",
  },
  {
    q: "Do you take commissions, murals or live painting?",
    a: "Yes. Steve paints commissioned pieces, murals, and live paintings at events and venues. Send a message from the Contact page with what you have in mind.",
  },
];

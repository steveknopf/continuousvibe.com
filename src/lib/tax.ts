import "server-only";
import Stripe from "stripe";
import type { Order } from "@/lib/orders";
import { stripe } from "@/lib/stripe";

// Sales tax from Stripe Tax (https://docs.stripe.com/tax/custom). It's worked out from the shipping
// address on the review page and again when the card is charged, added on top of the prices, and
// recorded with Stripe after payment so it shows in the Stripe Tax reports. Stripe only charges tax
// where a registration is added (Stripe Dashboard → Tax → Registrations); everywhere else it's $0.
// Items use the account's default tax code (general physical goods) and shipping the default shipping code.

export type Tax = { amount: number; calculation?: string };

const NO_TAX: Tax = { amount: 0 };

/** The sales tax on these lines and shipping, for the order's shipping address. */
export async function salesTax(
  order: Pick<Order, "id" | "shipping">,
  lines: { unitAmount: number; qty: number }[],
  shippingCost: number,
): Promise<Tax> {
  const ship = order.shipping;
  if (!order.id.startsWith("seti_") || !ship) return NO_TAX;
  try {
    const calc = await stripe().tax.calculations.create({
      currency: "usd",
      line_items: lines
        .filter((l) => l.unitAmount * l.qty > 0)
        .map((l, i) => ({ amount: l.unitAmount * l.qty, quantity: l.qty, reference: `line-${i}`, tax_behavior: "exclusive" })),
      shipping_cost: { amount: shippingCost, tax_behavior: "exclusive" },
      customer_details: {
        address: { line1: ship.line1, city: ship.city, state: ship.state, postal_code: ship.postalCode, country: "US" },
        address_source: "shipping",
      },
    });
    return { amount: calc.tax_amount_exclusive, calculation: calc.id ?? undefined };
  } catch (err) {
    // Stripe Tax not switched on for this account (e.g. live mode before setup): sell without tax.
    if (err instanceof Stripe.errors.StripeError && err.code === "stripe_tax_inactive") return NO_TAX;
    throw err;
  }
}

/** Records a paid order's tax with Stripe for the tax reports. Safe to call more than once. */
export async function recordTax(paymentIntentId: string, calculation: string | undefined) {
  if (!calculation) return;
  try {
    await stripe().tax.transactions.createFromCalculation({ calculation, reference: paymentIntentId });
  } catch (err) {
    // Already recorded for this payment.
    if (err instanceof Stripe.errors.StripeInvalidRequestError && /already created tax transaction/i.test(err.message)) return;
    throw err;
  }
}

import "server-only";
import { getReceipt } from "@/lib/orders";
import { sendReceipt } from "@/lib/receipt-email";
import { markOriginalsSold } from "@/lib/sold";
import { recordTax } from "@/lib/tax";

/** Once a payment goes through: any original in it is marked sold, its tax recorded, then the receipt goes out. */
export async function afterPayment(paymentIntentId: string) {
  const order = await getReceipt(paymentIntentId);
  if (!order) return;
  try {
    await markOriginalsSold(order);
  } catch (err) {
    console.error("Couldn't mark the originals sold for", paymentIntentId, err);
  }
  try {
    await recordTax(order.id, order.taxCalculation);
  } catch (err) {
    console.error("Couldn't record the sales tax for", paymentIntentId, err);
  }
  await sendReceipt(paymentIntentId);
}

import "server-only";
import { getReceipt } from "@/lib/orders";
import { sendReceipt } from "@/lib/receipt-email";
import { markOriginalsSold } from "@/lib/sold";

/** Once a payment goes through: any original in it is marked sold, then the receipt goes out. */
export async function afterPayment(paymentIntentId: string) {
  const order = await getReceipt(paymentIntentId);
  if (!order) return;
  try {
    await markOriginalsSold(order);
  } catch (err) {
    console.error("Couldn't mark the originals sold for", paymentIntentId, err);
  }
  await sendReceipt(paymentIntentId);
}

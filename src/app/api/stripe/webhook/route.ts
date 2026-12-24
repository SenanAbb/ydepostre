import { stripe } from "@/lib/payments/stripe";
import { confirmCheckoutSession } from "@/lib/payments/service";

const HANDLED = new Set(["checkout.session.completed", "checkout.session.async_payment_succeeded", "checkout.session.async_payment_failed", "checkout.session.expired"]);

/**
 * Webhook de Stripe. La firma se verifica con el cuerpo SIN tocar (por eso `text()`); sin firma válida, 400.
 * El estado del pago no se toma del evento: `confirmCheckoutSession` lo vuelve a consultar a Stripe.
 */
export async function POST(request: Request) {
  const s = stripe();
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const signature = request.headers.get("stripe-signature");
  if (!s || !secret || !signature) return new Response(null, { status: 400 });

  let event;
  try {
    event = s.webhooks.constructEvent(await request.text(), signature, secret);
  } catch {
    return new Response(null, { status: 400 });
  }
  if (HANDLED.has(event.type)) {
    const session = event.data.object as { id: string };
    await confirmCheckoutSession(session.id, { failed: event.type === "checkout.session.async_payment_failed" });
  }
  return new Response(null, { status: 200 });
}

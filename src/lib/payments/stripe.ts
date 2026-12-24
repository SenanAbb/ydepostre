import "server-only";

import Stripe from "stripe";

let client: Stripe | null = null;

/** Cliente de Stripe (se crea en el primer uso). `null` si falta la clave: el cobro responde «no disponible» en vez de romper. */
export function stripe(): Stripe | null {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) return null;
  return (client ??= new Stripe(key));
}

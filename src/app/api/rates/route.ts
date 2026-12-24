import { json } from "@/lib/auth/request";
import { getEurRate } from "@/lib/payments/fx";

/** Tasa USD → EUR vigente para mostrar el precio en euros antes de pagar (el cobro la vuelve a calcular en servidor). */
export async function GET() {
  const eur = await getEurRate();
  return json({ EUR: eur?.perUsd ?? null });
}

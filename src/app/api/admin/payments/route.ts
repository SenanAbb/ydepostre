import { guardAdmin } from "@/lib/auth/guards";
import { json } from "@/lib/auth/request";
import { getEurRate } from "@/lib/payments/fx";
import { listAdminPayments } from "@/lib/payments/service";

/** Pagos de todos los usuarios con filtros (`status`, `q` usuario, `recetario`, `currency`, `method`, `from`, `to`, `page`) y la tasa USD→EUR vigente. */
export async function GET(request: Request) {
  const auth = await guardAdmin(request, { mutating: false });
  if ("error" in auth) return auth.error;
  const p = new URL(request.url).searchParams;
  const get = (k: string) => p.get(k) || undefined;
  const uuid = /^[0-9a-f-]{36}$/i;
  const [result, eur] = await Promise.all([
    listAdminPayments({
      status: get("status"),
      q: get("q")?.slice(0, 80),
      recetarioId: uuid.test(p.get("recetario") ?? "") ? get("recetario") : undefined,
      currency: get("currency")?.toUpperCase().slice(0, 3),
      method: get("method")?.slice(0, 30),
      from: get("from"),
      to: get("to"),
      page: Math.max(1, Number(p.get("page")) || 1),
    }),
    getEurRate(),
  ]);
  return json({ ...result, eur: eur && { perUsd: eur.perUsd, source: eur.source, fetchedAt: eur.fetchedAt, live: eur.live } });
}

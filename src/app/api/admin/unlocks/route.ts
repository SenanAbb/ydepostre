import { z } from "zod";

import { guardAdmin } from "@/lib/auth/guards";
import { json } from "@/lib/auth/request";
import { MANUAL_METHODS } from "@/lib/currency";
import { listUnlockRequests } from "@/lib/unlocks/service";

const STATUSES = ["pending", "paid", "rejected"];

/** Solicitudes de desbloqueo con comprobante, paginadas. Filtros: `status`, `q` (usuario), `recetario`, `method`, `page`. */
export async function GET(request: Request) {
  const auth = await guardAdmin(request, { mutating: false });
  if ("error" in auth) return auth.error;
  const p = new URL(request.url).searchParams;
  const status = p.get("status") ?? "";
  const method = p.get("method") ?? "";
  const recetario = z.uuid().safeParse(p.get("recetario"));
  return json(
    await listUnlockRequests({
      status: STATUSES.includes(status) ? status : "",
      q: (p.get("q") ?? "").trim().slice(0, 80),
      recetarioId: recetario.success ? recetario.data : "",
      method: (MANUAL_METHODS as readonly string[]).includes(method) ? method : "",
      page: Math.max(1, Math.trunc(Number(p.get("page"))) || 1),
    }),
  );
}

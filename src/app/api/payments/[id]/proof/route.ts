import { z } from "zod";

import { getActiveSession } from "@/lib/auth/session";
import { readProof } from "@/lib/unlocks/service";

/** Comprobante de un desbloqueo: solo lo ve su dueño o el equipo. Cualquier otro caso responde un 404 vacío. */
export async function GET(_request: Request, ctx: RouteContext<"/api/payments/[id]/proof">) {
  const notFound = () => new Response(null, { status: 404, headers: { "Cache-Control": "no-store" } });
  const session = await getActiveSession();
  const id = z.uuid().safeParse((await ctx.params).id);
  if (!session || !id.success) return notFound();
  const proof = await readProof(session.user, id.data);
  if (!proof) return notFound();
  return new Response(new Uint8Array(proof.body), {
    headers: { "Content-Type": proof.type, "Content-Disposition": "inline", "X-Content-Type-Options": "nosniff", "Cache-Control": "private, no-store" },
  });
}

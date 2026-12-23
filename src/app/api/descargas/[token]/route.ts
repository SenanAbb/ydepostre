import { TOKEN_MAX_LENGTH } from "@/lib/auth/tokens";
import { getActiveSession } from "@/lib/auth/session";
import { redeemDownload } from "@/lib/recetarios/download";

/** Marcar el PDF lleva un momento con archivos grandes. */
export const maxDuration = 60;

const gone = () => new Response("Este enlace ya no es válido. Pide una descarga nueva desde tu cuenta.", { status: 404, headers: { "Cache-Control": "no-store" } });

/** Abre el enlace de descarga (un solo uso): entrega el PDF con tu marca de agua o 404 si no vale. */
export async function GET(_request: Request, ctx: RouteContext<"/api/descargas/[token]">) {
  const { token } = await ctx.params;
  const session = await getActiveSession();
  if (!session || token.length > TOKEN_MAX_LENGTH) return gone();
  const delivery = await redeemDownload(token, session.user);
  if (!delivery) return gone();
  return new Response(new Uint8Array(delivery.pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Length": String(delivery.pdf.length),
      "Content-Disposition": `attachment; filename="${delivery.filename}"`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

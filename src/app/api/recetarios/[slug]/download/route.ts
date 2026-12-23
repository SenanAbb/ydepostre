import { clientIp, isSameOrigin, json } from "@/lib/auth/request";
import { getActiveSession } from "@/lib/auth/session";
import { getDownloadQuota, requestDownload } from "@/lib/recetarios/download";
import { serviceResponse } from "@/lib/recetarios/route-helpers";

/** Pide la descarga del PDF: comprueba sesión, acceso y límite diario, y devuelve un enlace de un solo uso. */
export async function POST(request: Request, ctx: RouteContext<"/api/recetarios/[slug]/download">) {
  if (!isSameOrigin(request)) return json({ error: "forbidden" }, { status: 403 });
  const session = await getActiveSession();
  if (!session) return json({ error: "unauthorized", message: "Entra en tu cuenta para descargar." }, { status: 401 });
  const { slug } = await ctx.params;
  return serviceResponse(await requestDownload(session.user, slug, clientIp(request)));
}

/** Cupo de descargas que le quedan al usuario en este recetario (para mostrarlo junto al botón). */
export async function GET(_request: Request, ctx: RouteContext<"/api/recetarios/[slug]/download">) {
  const session = await getActiveSession();
  if (!session) return json({ error: "unauthorized", message: "Entra en tu cuenta." }, { status: 401 });
  const { slug } = await ctx.params;
  const res = serviceResponse(await getDownloadQuota(session.user, slug));
  res.headers.set("Cache-Control", "private, no-store");
  return res;
}

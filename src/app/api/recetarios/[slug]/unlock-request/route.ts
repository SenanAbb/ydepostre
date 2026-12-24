import { isSameOrigin, json } from "@/lib/auth/request";
import { getActiveSession } from "@/lib/auth/session";
import { PROOF_MAX_BYTES, requestUnlock } from "@/lib/unlocks/service";

/** El usuario pide el desbloqueo de un recetario pagado fuera de la web: multipart con `method`, `reference`, `note` y `proof` (archivo). */
export async function POST(request: Request, ctx: RouteContext<"/api/recetarios/[slug]/unlock-request">) {
  if (!isSameOrigin(request)) return json({ error: "forbidden" }, { status: 403 });
  const session = await getActiveSession();
  if (!session) return json({ error: "unauthorized", message: "Entra en tu cuenta para continuar." }, { status: 401 });
  // Se corta antes de leer el cuerpo si ya declara más de lo permitido (el resto del tope lo da el tamaño real del archivo).
  if (Number(request.headers.get("content-length") ?? 0) > PROOF_MAX_BYTES + 64 * 1024) return json({ error: "too_large", message: "El comprobante pesa demasiado (máximo 4 MB)." }, { status: 413 });
  const form = await request.formData().catch(() => null);
  if (!form) return json({ error: "invalid_data", message: "Petición no válida." }, { status: 400 });
  const str = (k: string) => (typeof form.get(k) === "string" ? (form.get(k) as string) : null);
  const file = form.get("proof");
  const { slug } = await ctx.params;
  const res = await requestUnlock(session.user, slug, { method: str("method") ?? "", reference: str("reference"), note: str("note"), file: file instanceof File ? file : null });
  return res.ok ? json({ ok: true, id: res.id }, { status: 201 }) : json({ error: "failed", message: res.message }, { status: res.status });
}

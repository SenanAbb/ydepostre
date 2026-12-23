import { readPublicFile } from "@/lib/storage/fs-storage";
import { isLocalStorage } from "@/lib/storage";

const TYPES: Record<string, string> = { webp: "image/webp", png: "image/png", jpg: "image/jpeg" };

/**
 * Sirve la zona PÚBLICA del almacenamiento local (solo desarrollo). Con Neon las imágenes salen de su propio dominio y
 * esta ruta no existe. Las claves incluyen un identificador de cada procesado, por eso la caché puede ser eterna.
 */
export async function GET(_request: Request, ctx: RouteContext<"/media/[...key]">) {
  if (!isLocalStorage() || process.env.NODE_ENV === "production") return new Response(null, { status: 404 });
  const { key } = await ctx.params;
  try {
    const body = await readPublicFile(key.join("/"));
    const ext = key.at(-1)?.split(".").pop() ?? "";
    return new Response(new Uint8Array(body), { headers: { "Content-Type": TYPES[ext] ?? "application/octet-stream", "Cache-Control": "public, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff" } });
  } catch {
    return new Response(null, { status: 404 });
  }
}

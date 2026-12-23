import "server-only";

import { createHash, randomBytes } from "node:crypto";

import { hasRecetarioAccess } from "@/lib/access";
import type { SessionUser } from "@/lib/auth/types";
import { db } from "@/lib/db";
import { storage } from "@/lib/storage";
import { MINUTE_MS, since } from "@/lib/throttle";

import type { ServiceResult } from "./service";
import { watermarkPdf } from "./watermark";
import { WATERMARK_LOGO_PNG } from "./watermark-logo";

/** Descargas que se pueden PEDIR por usuario y recetario en una ventana móvil de 24 h. */
export const MAX_DOWNLOADS_PER_DAY = 5;
const DAY_MS = 24 * 60 * MINUTE_MS;
/** Vida del enlace: tiempo de sobra para abrirlo, no para compartirlo. */
const TOKEN_TTL_MS = 10 * MINUTE_MS;

/**
 * Reintento gratis: si alguien cancela el diálogo de «guardar» o se corta la conexión, pedir otra vez enseguida NO gasta
 * otra descarga del cupo. Dos peticiones a menos de 3 minutos de la primera cuentan como una (máximo 2 por grupo, para que no
 * sirva de agujero: el tope real es de 10 peticiones al día).
 */
const RETRY_WINDOW_MS = 3 * MINUTE_MS;
const RETRIES_PER_GROUP = 2;

type Group = { anchor: number; size: number };

/** Agrupa las peticiones (ordenadas de antigua a nueva) en descargas «de cupo». */
function groupRequests(times: number[]): Group[] {
  const groups: Group[] = [];
  for (const t of times) {
    const last = groups.at(-1);
    if (last && t - last.anchor < RETRY_WINDOW_MS && last.size < RETRIES_PER_GROUP) last.size++;
    else groups.push({ anchor: t, size: 1 });
  }
  return groups;
}

const hash = (token: string) => createHash("sha256").update(token).digest();
const fail = (status: number, message: string) => ({ ok: false as const, status, message });

/** Cupo diario de un usuario en un recetario. `resetAt` = cuándo se libera la descarga más antigua (null si no ha usado ninguna). */
export type DownloadQuota = { max: number; remaining: number; resetAt: string | null; serverNow: string };

type Reader = Pick<typeof db, "download">;

async function quotaOf(tx: Reader, userId: string, recetarioId: string): Promise<DownloadQuota & { joinsLast: boolean }> {
  const rows = await tx.download.findMany({
    where: { userId, recetarioId, createdAt: { gte: since(DAY_MS) } },
    orderBy: { createdAt: "asc" },
    select: { createdAt: true },
  });
  const groups = groupRequests(rows.map((x) => x.createdAt.getTime()));
  const oldest = groups[0]?.anchor;
  const last = groups.at(-1);
  return {
    joinsLast: !!last && Date.now() - last.anchor < RETRY_WINDOW_MS && last.size < RETRIES_PER_GROUP,
    max: MAX_DOWNLOADS_PER_DAY,
    remaining: Math.max(0, MAX_DOWNLOADS_PER_DAY - groups.length),
    resetAt: oldest !== undefined ? new Date(oldest + DAY_MS).toISOString() : null,
    serverNow: new Date().toISOString(),
  };
}

const publicQuota = (q: DownloadQuota & { joinsLast: boolean }): DownloadQuota => ({ max: q.max, remaining: q.remaining, resetAt: q.resetAt, serverNow: q.serverNow });

/** Cupo de descargas para mostrarlo en la ficha. Mismas comprobaciones de acceso que descargar. */
export async function getDownloadQuota(user: SessionUser, slug: string): Promise<ServiceResult<{ quota: DownloadQuota }>> {
  const r = await db.recetario.findUnique({ where: { slug }, select: { id: true } });
  if (!r) return fail(404, "Ese recetario no está disponible.");
  if (!(await hasRecetarioAccess(user, r.id))) return fail(403, "Todavía no tienes este recetario.");
  return { ok: true, quota: publicQuota(await quotaOf(db, user.id, r.id)) };
}

/**
 * Paso 1: el usuario pide descargar. Se comprueba (en servidor) correo verificado, acceso al recetario y límite diario,
 * y se emite un enlace de UN SOLO USO. En la BD solo queda el SHA-256 del token. Con el límite bajo un candado por
 * usuario+recetario, dos peticiones simultáneas no pueden colarse por encima de las 5.
 */
export async function requestDownload(user: SessionUser, slug: string, ip: string | null): Promise<ServiceResult<{ url: string; quota: DownloadQuota }>> {
  const r = await db.recetario.findUnique({ where: { slug }, include: { versions: { where: { state: "published" }, select: { id: true, pdfKey: true } } } });
  const version = r?.versions[0];
  if (!r || !version?.pdfKey) return fail(404, "Ese recetario no está disponible.");
  if (!user.emailVerified) return fail(403, "Verifica tu correo para descargar tus recetarios.");
  if (!(await hasRecetarioAccess(user, r.id))) return fail(403, "Todavía no tienes este recetario.");

  const token = randomBytes(32).toString("base64url");
  return db.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${`${user.id}:${r.id}`}))`;
    const before = await quotaOf(tx, user.id, r.id);
    if (before.remaining === 0 && !before.joinsLast) return { ...fail(429, `Has llegado al límite de ${MAX_DOWNLOADS_PER_DAY} descargas de este recetario en 24 horas.`), quota: publicQuota(before) };
    await tx.download.create({ data: { userId: user.id, recetarioId: r.id, versionId: version.id, tokenHash: hash(token), expiresAt: new Date(Date.now() + TOKEN_TTL_MS), ip } });
    return { ok: true as const, url: `/api/descargas/${token}`, quota: publicQuota(await quotaOf(tx, user.id, r.id)) };
  });
}

export type Delivery = { pdf: Buffer; filename: string };

/**
 * Paso 2: se abre el enlace. El token se gasta con un UPDATE atómico (solo si es de ESTE usuario, no ha caducado y nadie
 * lo usó), así que dos aperturas a la vez no pueden descargar ambas. Entrega el PDF con la marca de agua personal; el
 * original no sale nunca del almacenamiento privado. Cualquier fallo responde igual (404) para no dar pistas.
 */
export async function redeemDownload(token: string, user: SessionUser): Promise<Delivery | null> {
  const rows = await db.$queryRaw<{ id: string; recetario_id: string; version_id: string }[]>`
    UPDATE downloads SET redeemed_at = now()
    WHERE token_hash = ${hash(token)} AND user_id = ${user.id}::uuid AND redeemed_at IS NULL AND expires_at > now()
    RETURNING id, recetario_id, version_id`;
  const row = rows[0];
  if (!row) return null;
  // Un acceso retirado entre el paso 1 y el 2 también cuenta.
  if (!(await hasRecetarioAccess(user, row.recetario_id))) return null;

  const version = await db.recetarioVersion.findUnique({ where: { id: row.version_id }, select: { pdfKey: true, recetario: { select: { slug: true } } } });
  if (!version?.pdfKey) return null;
  const original = await storage().getPrivate(version.pdfKey);
  const name = [user.name, user.lastName1, user.lastName2].filter(Boolean).join(" ");
  const pdf = watermarkPdf(original, { name, email: user.email, ref: row.id.slice(0, 8).toUpperCase(), date: new Date(), logoPng: WATERMARK_LOGO_PNG });
  return { pdf, filename: `ydepostre-${version.recetario.slug}.pdf` };
}

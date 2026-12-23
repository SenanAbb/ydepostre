import "server-only";

import type { Prisma, RecetarioVersion } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { storage } from "@/lib/storage";

import type { VersionAssets } from "./schema";

/** Carpeta de una pasada de imágenes: `recetarios/<id>/<carpeta>` (las claves son `<carpeta>/<archivo>.webp`). */
export const assetPrefix = (key: string) => key.split("/").slice(0, 3).join("/");

/** Todas las claves de imagen de una versión. */
export const assetKeys = (a: VersionAssets | null | undefined): string[] => [a?.cover, a?.hero, a?.heroAuto, ...(a?.pages ?? [])].flatMap((x) => (x ? [x.key] : []));

/** ¿Usa otra versión de este recetario las imágenes de esa carpeta? (un borrador nuevo hereda las de la publicada) */
export async function prefixUsedElsewhere(recetarioId: string, versionId: string, prefix: string): Promise<boolean> {
  const others = await db.recetarioVersion.findMany({ where: { recetarioId, id: { not: versionId } }, select: { assets: true } });
  return others.some((o) => JSON.stringify(o.assets ?? "").includes(`"${prefix}/`));
}

/** Borra una carpeta de imágenes si ninguna otra versión la usa. Nunca lanza: un archivo huérfano no debe romper la operación. */
export async function dropPrefixIfUnused(recetarioId: string, versionId: string, prefix: string): Promise<void> {
  if (await prefixUsedElsewhere(recetarioId, versionId, prefix)) return;
  await storage().deletePublicPrefix(prefix).catch((e) => console.error("Imágenes no borradas:", e));
}

/** Borra los PDF privados y todas las imágenes públicas de un recetario ya eliminado de la BD. */
export async function purgeRecetarioFiles(recetarioId: string, versions: Pick<RecetarioVersion, "pdfKey">[]): Promise<void> {
  const store = storage();
  for (const v of versions) if (v.pdfKey) await store.deletePrivate(v.pdfKey).catch((e) => console.error("PDF no borrado:", e));
  await store.deletePublicPrefix(`recetarios/${recetarioId}`).catch((e) => console.error("Imágenes no borradas:", e));
}

/**
 * Ejecuta `fn` con la fila del BORRADOR bloqueada (`FOR UPDATE`) y releída: nadie puede publicarlo ni cambiarlo a la vez.
 * Devuelve `null` si esa versión ya no es un borrador (se publicó o se descartó mientras tanto).
 */
export async function withDraft<T>(versionId: string, fn: (tx: Prisma.TransactionClient, version: RecetarioVersion) => Promise<T>): Promise<T | null> {
  return db.$transaction(async (tx) => {
    const locked = await tx.$queryRaw<{ id: string }[]>`SELECT id FROM recetario_versions WHERE id = ${versionId}::uuid AND state = 'draft' FOR UPDATE`;
    if (!locked.length) return null;
    return fn(tx, await tx.recetarioVersion.findUniqueOrThrow({ where: { id: versionId } }));
  });
}

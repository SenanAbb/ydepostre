import "server-only";

import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";

import { assertSafeKey, type Storage } from "./types";

/**
 * Driver para desarrollo: todo en una carpeta FUERA de `web/` (por defecto `../storage`), así los PDF nunca quedan
 * dentro de lo que se publica. La zona pública se sirve por `/media/...` (ver app/media). Mismo contrato que R2.
 */
export function createFsStorage(root = process.env.STORAGE_DIR ?? path.resolve(process.cwd(), "..", "storage")): Storage {
  const file = (zone: "private" | "public", key: string) => {
    assertSafeKey(key);
    return path.join(/*turbopackIgnore: true*/ root, zone, ...key.split("/"));
  };
  const put = async (zone: "private" | "public", key: string, body: Buffer) => {
    const target = file(zone, key);
    await mkdir(path.dirname(target), { recursive: true });
    await writeFile(target, body);
  };

  return {
    putPrivate: (key, body) => put("private", key, body),
    getPrivate: (key) => readFile(file("private", key)),
    deletePrivate: (key) => rm(file("private", key), { force: true }),
    presignPrivateUpload: async () => null,
    presignPrivateDownload: async () => {
      throw new Error("La descarga firmada solo existe con el driver de R2; en local se sirve por la API.");
    },
    putPublic: (key, body) => put("public", key, body),
    deletePublicPrefix: (prefix) => rm(file("public", prefix), { recursive: true, force: true }),
    publicUrl: (key) => `/media/${key}`,
  };
}

/** Lee un archivo de la zona pública (solo para la ruta /media del driver local). */
export async function readPublicFile(key: string, root = process.env.STORAGE_DIR ?? path.resolve(process.cwd(), "..", "storage")): Promise<Buffer> {
  assertSafeKey(key);
  return readFile(path.join(/*turbopackIgnore: true*/ root, "public", ...key.split("/")));
}

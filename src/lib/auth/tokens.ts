import "server-only";

import { createHash, randomBytes } from "node:crypto";

import { db } from "@/lib/db";

import type { AuthTokenPurpose } from "@/generated/prisma/enums";

/** Longitud máxima de un token en claro (de sobra para 32 bytes en base64url): descarta basura antes de tocar la BD. */
export const TOKEN_MAX_LENGTH = 128;

const hash = (token: string) => createHash("sha256").update(token).digest();

/**
 * Emite un token de un solo uso (256 bits) y devuelve el valor en claro, que solo viaja en el enlace del correo
 * (en la BD queda su SHA-256) junto con su id. Por defecto los pendientes anteriores del mismo propósito dejan de valer;
 * con `keepPending` siguen vigentes (recuperar contraseña: que un tercero que pide enlaces no pueda invalidar el de la usuaria).
 */
export async function issueAuthToken(args: {
  userId: string;
  purpose: AuthTokenPurpose;
  email: string;
  ttlMs: number;
  ip: string | null;
  keepPending?: boolean;
}): Promise<{ token: string; id: string }> {
  const token = randomBytes(32).toString("base64url");
  const create = db.authToken.create({
    data: {
      userId: args.userId,
      purpose: args.purpose,
      email: args.email,
      tokenHash: hash(token),
      expiresAt: new Date(Date.now() + args.ttlMs),
      ip: args.ip,
    },
  });
  const created = args.keepPending
    ? await create
    : (await db.$transaction([db.authToken.deleteMany({ where: { userId: args.userId, purpose: args.purpose, usedAt: null } }), create]))[1];
  return { token, id: created.id };
}

export type ConsumeResult =
  | { status: "ok"; userId: string; email: string }
  | { status: "invalid" | "expired" };

/** Cliente de BD con el que gastar un token: el normal o el de una transacción interactiva. */
type TokenClient = Pick<typeof db, "authToken">;

/**
 * Gasta un token: lo marca como usado de forma atómica (dos clics a la vez no pueden gastarlo dos veces).
 * Con `client` de una transacción, el token solo queda gastado si la transacción termina bien.
 */
export async function consumeAuthToken(token: string, purpose: AuthTokenPurpose, client: TokenClient = db): Promise<ConsumeResult> {
  if (token.length > TOKEN_MAX_LENGTH) return { status: "invalid" };
  const row = await client.authToken.findUnique({ where: { tokenHash: hash(token) } });
  if (!row || row.purpose !== purpose || row.usedAt) return { status: "invalid" };
  if (row.expiresAt <= new Date()) return { status: "expired" };
  const claimed = await client.authToken.updateMany({ where: { id: row.id, usedAt: null }, data: { usedAt: new Date() } });
  return claimed.count === 1 ? { status: "ok", userId: row.userId, email: row.email } : { status: "invalid" };
}

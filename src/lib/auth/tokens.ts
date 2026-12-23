import "server-only";

import { createHash, randomBytes } from "node:crypto";

import { db } from "@/lib/db";

import type { AuthTokenPurpose } from "@/generated/prisma/enums";

const hash = (token: string) => createHash("sha256").update(token).digest();

/**
 * Emite un token de un solo uso (256 bits) y devuelve el valor en claro, que solo viaja en el enlace del correo:
 * en la BD queda su SHA-256. Los tokens pendientes anteriores del mismo propósito dejan de valer.
 */
export async function issueAuthToken(args: {
  userId: string;
  purpose: AuthTokenPurpose;
  email: string;
  ttlMs: number;
  ip: string | null;
}): Promise<string> {
  const token = randomBytes(32).toString("base64url");
  await db.$transaction([
    db.authToken.deleteMany({ where: { userId: args.userId, purpose: args.purpose, usedAt: null } }),
    db.authToken.create({
      data: {
        userId: args.userId,
        purpose: args.purpose,
        email: args.email,
        tokenHash: hash(token),
        expiresAt: new Date(Date.now() + args.ttlMs),
        ip: args.ip,
      },
    }),
  ]);
  return token;
}

export type ConsumeResult =
  | { status: "ok"; userId: string; email: string }
  | { status: "invalid" | "expired" };

/** Gasta un token: lo marca como usado de forma atómica (dos clics a la vez no pueden gastarlo dos veces). */
export async function consumeAuthToken(token: string, purpose: AuthTokenPurpose): Promise<ConsumeResult> {
  if (token.length > 128) return { status: "invalid" };
  const row = await db.authToken.findUnique({ where: { tokenHash: hash(token) } });
  if (!row || row.purpose !== purpose || row.usedAt) return { status: "invalid" };
  if (row.expiresAt <= new Date()) return { status: "expired" };
  const claimed = await db.authToken.updateMany({ where: { id: row.id, usedAt: null }, data: { usedAt: new Date() } });
  return claimed.count === 1 ? { status: "ok", userId: row.userId, email: row.email } : { status: "invalid" };
}

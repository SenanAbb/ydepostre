import "server-only";

import { createHash, randomBytes } from "node:crypto";

import { cookies } from "next/headers";

import { db } from "@/lib/db";

import type { SessionUser } from "./types";

const isProd = process.env.NODE_ENV === "production";
/** En producción (HTTPS) el prefijo __Host- obliga a Secure + path=/ + sin Domain: la cookie no se puede fijar desde subdominios. */
export const SESSION_COOKIE = isProd ? "__Host-ydp_session" : "ydp_session";
export const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;
/** Refresca last_seen_at como mucho cada 5 min (evita una escritura por petición). */
const TOUCH_EVERY_MS = 5 * 60 * 1000;

const COOKIE_OPTIONS = { httpOnly: true, secure: isProd, sameSite: "lax", path: "/" } as const;

/** En la BD solo vive el SHA-256 del token: un volcado de la tabla no permite suplantar a nadie. */
const hashToken = (token: string) => createHash("sha256").update(token).digest();

export type SessionMeta = { ip: string | null; userAgent: string | null };

/** Fila de usuario → lo único que viaja al navegador. Única definición de ese mapeo. */
export const toSessionUser = (u: Omit<SessionUser, "emailVerified"> & { emailVerifiedAt: Date | null }): SessionUser => ({
  id: u.id,
  name: u.name,
  lastName1: u.lastName1,
  lastName2: u.lastName2,
  phone: u.phone,
  email: u.email,
  role: u.role,
  emailVerified: u.emailVerifiedAt !== null,
});

const MAX_TOKEN_LENGTH = 128;

/** Token de la cookie de la petición actual (descarta valores absurdamente largos antes de tocar la BD). */
async function readSessionToken(): Promise<string | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  return token && token.length <= MAX_TOKEN_LENGTH ? token : null;
}

/**
 * Abre una sesión nueva para la usuaria, en la misma transacción que el resto del acceso correcto:
 * olvida sus fallos previos, registra el acierto, anota last_login_at y revoca la sesión que trajera el navegador.
 * La cookie solo se emite cuando todo eso ya está confirmado.
 */
export async function completeLogin(userId: string, email: string, meta: SessionMeta): Promise<void> {
  const previous = await readSessionToken();
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);
  const now = new Date();

  await db.$transaction([
    ...(previous ? [db.session.updateMany({ where: { tokenHash: hashToken(previous), revokedAt: null }, data: { revokedAt: now } })] : []),
    db.loginAttempt.deleteMany({ where: { email, success: false } }),
    db.loginAttempt.create({ data: { email, ip: meta.ip, success: true } }),
    db.user.update({ where: { id: userId }, data: { lastLoginAt: now } }),
    db.session.create({ data: { userId, tokenHash: hashToken(token), expiresAt, ip: meta.ip, userAgent: meta.userAgent } }),
  ]);

  (await cookies()).set(SESSION_COOKIE, token, { ...COOKIE_OPTIONS, expires: expiresAt });
}

export type ActiveSession = {
  id: string;
  createdAt: Date;
  lastSeenAt: Date;
  expiresAt: Date;
  ip: string | null;
  userAgent: string | null;
  user: SessionUser;
};

/** Sesión válida de la petición actual (cookie → hash → fila no revocada, no caducada y de usuaria no bloqueada) o null. */
export async function getActiveSession(): Promise<ActiveSession | null> {
  const token = await readSessionToken();
  if (!token) return null;

  const row = await db.session.findUnique({
    where: { tokenHash: hashToken(token) },
    include: { user: true },
  });
  const now = new Date();
  if (!row || row.revokedAt || row.expiresAt <= now || row.user.disabledAt || row.user.deactivatedAt) return null;

  if (now.getTime() - row.lastSeenAt.getTime() > TOUCH_EVERY_MS) {
    // No bloquea la respuesta: si falla, se reintenta en la próxima petición.
    void db.session.update({ where: { id: row.id }, data: { lastSeenAt: now } }).catch(() => {});
  }
  return {
    id: row.id,
    createdAt: row.createdAt,
    lastSeenAt: row.lastSeenAt,
    expiresAt: row.expiresAt,
    ip: row.ip,
    userAgent: row.userAgent,
    user: toSessionUser(row.user),
  };
}

/** Usuario de la sesión actual (o null). Es lo único que debe usar el resto del back para saber "quién es". */
export async function getSessionUser(): Promise<SessionUser | null> {
  return (await getActiveSession())?.user ?? null;
}

/** Revoca la sesión de la cookie actual (si hay) y borra la cookie. Idempotente. */
export async function destroySession(): Promise<void> {
  const token = await readSessionToken();
  if (token) {
    await db.session.updateMany({ where: { tokenHash: hashToken(token), revokedAt: null }, data: { revokedAt: new Date() } });
  }
  // Con el prefijo __Host- el navegador ignora un Set-Cookie sin Secure, también para borrar: mismos atributos y maxAge 0.
  (await cookies()).set(SESSION_COOKIE, "", { ...COOKIE_OPTIONS, maxAge: 0 });
}

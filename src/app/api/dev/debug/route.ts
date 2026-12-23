import { isAdmin, isSuperadmin } from "@/lib/auth/roles";
import { json } from "@/lib/auth/request";
import { getActiveSession } from "@/lib/auth/session";
import { db } from "@/lib/db";

/**
 * SOLO DESARROLLO. Datos para el botón de depuración (components/dev/DevDebug.tsx).
 * En producción responde 404 como si no existiera. Nunca devuelve secretos (ni hashes ni tokens ni contraseñas).
 */
export async function GET() {
  if (process.env.NODE_ENV === "production") return new Response(null, { status: 404 });

  const started = performance.now();
  let database: { ok: boolean; host?: string; latencyMs?: number; error?: string };
  try {
    await db.$queryRaw`SELECT 1`;
    database = { ok: true, host: new URL(process.env.DATABASE_URL ?? "").host, latencyMs: Math.round(performance.now() - started) };
  } catch {
    // Sin el mensaje original: los errores del driver pueden incluir trozos de la cadena de conexión.
    database = { ok: false, error: "No se pudo consultar la BD (¿falta DATABASE_URL o está caída?)." };
  }

  const session = await getActiveSession();
  let account = null;
  if (session) {
    const [activeSessions, recentAttempts] = await Promise.all([
      db.session.count({ where: { userId: session.user.id, revokedAt: null, expiresAt: { gt: new Date() } } }),
      db.loginAttempt.findMany({ where: { email: session.user.email }, orderBy: { createdAt: "desc" }, take: 5, select: { success: true, ip: true, createdAt: true } }),
    ]);
    const { role } = session.user;
    account = {
      user: session.user,
      session: {
        id: session.id,
        createdAt: session.createdAt,
        lastSeenAt: session.lastSeenAt,
        expiresAt: session.expiresAt,
        ip: session.ip,
        userAgent: session.userAgent,
      },
      permissions: { isAdmin: isAdmin(role), isSuperadmin: isSuperadmin(role) },
      activeSessionsOfUser: activeSessions,
      recentLoginAttempts: recentAttempts,
    };
  }

  return json({
    env: { nodeEnv: process.env.NODE_ENV, node: process.version },
    database,
    authenticated: Boolean(session),
    account,
  });
}

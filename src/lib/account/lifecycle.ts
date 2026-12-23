import "server-only";

import { db } from "@/lib/db";
import { LEGAL_VERSION, MARKETING_WITHDRAW_TEXT } from "@/lib/legal";

/** Operaciones (para una transacción) que retiran el consentimiento comercial si ahora mismo está dado. */
async function withdrawMarketingOps(userId: string, ip: string | null) {
  const last = await db.consent.findFirst({ where: { userId, type: "marketing" }, orderBy: [{ createdAt: "desc" }, { id: "desc" }], select: { granted: true } });
  if (!last?.granted) return [];
  return [
    db.consent.create({
      data: { userId, type: "marketing", granted: false, documentVersion: LEGAL_VERSION, textSnapshot: MARKETING_WITHDRAW_TEXT, source: "baja", ip },
    }),
  ];
}

const revokeSessions = (userId: string) => db.session.updateMany({ where: { userId, revokedAt: null }, data: { revokedAt: new Date() } });

/** Suspensión voluntaria: cierra todas las sesiones y retira las novedades. Reversible al volver a entrar. */
export async function deactivateAccount(userId: string, ip: string | null): Promise<void> {
  await db.$transaction([
    db.user.update({ where: { id: userId }, data: { deactivatedAt: new Date() } }),
    revokeSessions(userId),
    ...(await withdrawMarketingOps(userId, ip)),
  ]);
}

/** Solicitud de eliminación: suspende la cuenta y deja la petición pendiente para un admin. Idempotente. */
export async function requestDeletion(userId: string, ip: string | null): Promise<{ id: string }> {
  const now = new Date();
  const existing = await db.accountDeletionRequest.findFirst({ where: { userId, status: "pending" }, select: { id: true } });
  if (existing) return existing;
  const [, request] = await db.$transaction([
    db.user.update({ where: { id: userId }, data: { deactivatedAt: now, deletionRequestedAt: now } }),
    db.accountDeletionRequest.create({ data: { userId }, select: { id: true } }),
    revokeSessions(userId),
    ...(await withdrawMarketingOps(userId, ip)),
  ]);
  return request;
}

/** Reactivación (tras comprobar credenciales): quita la suspensión y cancela una solicitud de eliminación pendiente. */
export async function reactivateAccount(userId: string): Promise<void> {
  await db.$transaction([
    db.user.update({ where: { id: userId }, data: { deactivatedAt: null, deletionRequestedAt: null } }),
    db.accountDeletionRequest.updateMany({ where: { userId, status: "pending" }, data: { status: "cancelled", resolvedAt: new Date() } }),
  ]);
}

/**
 * Ejecuta la eliminación: borra los datos personales y conserva la fila (los pedidos y pagos que la ley obliga a
 * guardar siguen apuntando a ella, ya anónima). Todo en una transacción; cierra la solicitud y anota quién la resolvió.
 * Es irreversible, así que reclama la solicitud y la cuenta de forma condicional: si la usuaria se reactivó (o ya la
 * resolvió otro admin) a la vez, no se borra nada y devuelve false.
 */
export async function anonymizeAccount(requestId: string, userId: string, adminId: string): Promise<boolean> {
  const now = new Date();
  return db.$transaction(async (tx) => {
    const claimed = await tx.accountDeletionRequest.updateMany({
      where: { id: requestId, userId, status: "pending" },
      data: { status: "completed", resolvedAt: now, resolvedBy: adminId },
    });
    const user = await tx.user.findUnique({ where: { id: userId }, select: { email: true, deactivatedAt: true, anonymizedAt: true } });
    if (claimed.count !== 1 || !user?.deactivatedAt || user.anonymizedAt) return false;

    await tx.user.update({
      where: { id: userId },
      data: {
        name: "Cuenta eliminada",
        lastName1: "",
        lastName2: "",
        phone: null,
        email: `eliminada-${userId}@anonimo.invalid`,
        passwordHash: null,
        emailVerifiedAt: null,
        deactivatedAt: now,
        deletionRequestedAt: null,
        anonymizedAt: now,
      },
    });
    await tx.session.deleteMany({ where: { userId } });
    await tx.authToken.deleteMany({ where: { userId } });
    // Rastros con el correo original (límites de intentos). `consents` NO se toca: es de solo añadir (la BD lo impide)
    // porque es la prueba legal de lo que la usuaria aceptó y cuándo, y ya queda sin nombre ni correo al anonimizar la cuenta.
    await tx.loginAttempt.deleteMany({ where: { email: user.email } });
    await tx.passwordResetRequest.deleteMany({ where: { email: user.email } });
    return true;
  });
}

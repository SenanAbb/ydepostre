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
 */
export async function anonymizeAccount(requestId: string, userId: string, adminId: string): Promise<void> {
  const now = new Date();
  await db.$transaction([
    db.user.update({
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
    }),
    db.session.deleteMany({ where: { userId } }),
    db.authToken.deleteMany({ where: { userId } }),
    db.accountDeletionRequest.update({ where: { id: requestId }, data: { status: "completed", resolvedAt: now, resolvedBy: adminId } }),
  ]);
}

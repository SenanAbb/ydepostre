import { defineConfig } from "prisma/config";

// El CLI de Prisma no lee .env.local por sí solo.
try {
  process.loadEnvFile(".env.local");
} catch {
  /* sin .env.local: se usan las variables del entorno (CI, producción) */
}

/**
 * Prisma se usa SOLO como cliente de consultas. El esquema real lo crean las migraciones SQL de /db
 * (./db.sh migrate); `npm run db:pull` regenera prisma/schema.prisma a partir de la BD.
 * El CLI usa la conexión directa (sin pooler); la app, DATABASE_URL (con pooler).
 */
export default defineConfig({
  schema: "prisma/schema.prisma",
  datasource: { url: process.env.DIRECT_DATABASE_URL ?? process.env.DATABASE_URL ?? "" },
});

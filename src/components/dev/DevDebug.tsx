"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useId, useState } from "react";

import { useSession } from "@/components/auth/SessionProvider";
import { cn } from "@/lib/cn";

type DebugData = {
  env: { nodeEnv: string; node: string };
  database: { ok: boolean; host?: string; latencyMs?: number; error?: string };
  authenticated: boolean;
  account: null | {
    user: { id: string; name: string; email: string; role: string; emailVerified: boolean };
    session: { id: string; createdAt: string; lastSeenAt: string; expiresAt: string; ip: string | null; userAgent: string | null };
    permissions: Record<string, boolean>;
    activeSessionsOfUser: number;
    recentLoginAttempts: { success: boolean; ip: string | null; createdAt: string }[];
  };
};

/** Cuentas de las seeds de /db (contraseña "test"): entrada rápida para probar cada rol. */
const QUICK_LOGINS = [
  { label: "Usuario", email: "test@test.com" },
  { label: "Sin verificar", email: "sinverificar@test.com" },
  { label: "Admin", email: "admin@test.com" },
  { label: "Superadmin", email: "superadmin@test.com" },
] as const;

const fmt = (iso: string) => new Date(iso).toLocaleString("es-ES", { dateStyle: "short", timeStyle: "medium" });

/**
 * SOLO DESARROLLO (PLACEHOLDER-PROD): botón siempre visible con datos de depuración — usuario, rol, permisos, sesión,
 * estado de la BD y del cliente — y entrada rápida con las cuentas de prueba. El layout no lo monta en producción y
 * /api/dev/debug responde 404 allí.
 */
export function DevDebug() {
  const { user, ready, signIn, signOut } = useSession();
  const pathname = usePathname();
  const panelId = useId();
  const [open, setOpen] = useState(false);
  const [data, setData] = useState<DebugData | null>(null);
  const [busy, setBusy] = useState(false);
  const [client, setClient] = useState("");

  const load = useCallback(async () => {
    try {
      setData((await (await fetch("/api/dev/debug", { cache: "no-store" })).json()) as DebugData);
    } catch {
      setData(null);
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
    setClient(`${window.innerWidth}×${window.innerHeight} · DPR ${window.devicePixelRatio} · reduce-motion ${matchMedia("(prefers-reduced-motion: reduce)").matches ? "sí" : "no"}`);
  }, [open, user?.id, pathname, load]);

  const run = async (fn: () => Promise<unknown>) => {
    setBusy(true);
    await fn();
    setBusy(false);
  };

  const role = user?.role ?? "—";
  const row = "flex justify-between gap-3 py-0.5";
  const btn = "min-h-9 rounded-lg border border-white/25 px-2.5 text-[0.75rem] font-semibold text-white transition-colors [@media(hover:hover)]:hover:bg-white/15 disabled:opacity-50";

  return (
    <div className="fixed bottom-[calc(5.75rem+env(safe-area-inset-bottom))] right-3 z-[90] lg:bottom-4" data-placeholder>
      {open ? (
        <section
          id={panelId}
          aria-label="Depuración (solo desarrollo)"
          className="mb-2 max-h-[70svh] w-[min(22rem,calc(100vw-1.5rem))] overflow-y-auto rounded-2xl bg-cobalt-900/95 p-3.5 font-mono text-[0.72rem] leading-snug text-white shadow-2xl"
        >
          <p className="mb-1.5 font-bold text-gold">DEV · depuración</p>
          <div className={row}><span>Ruta</span><span>{pathname}</span></div>
          <div className={row}><span>Cliente</span><span className="text-right">{client}</span></div>
          <div className={row}><span>Entorno</span><span>{data?.env.nodeEnv ?? "…"} · node {data?.env.node ?? "…"}</span></div>
          <div className={row}>
            <span>Base de datos</span>
            <span className={data?.database.ok ? "text-green-300" : "text-red-300"}>
              {data ? (data.database.ok ? `OK · ${data.database.latencyMs} ms` : `ERROR ${data.database.error}`) : "…"}
            </span>
          </div>
          {data?.database.host ? <div className="break-all text-white/60">{data.database.host}</div> : null}

          <p className="mb-1 mt-3 font-bold text-gold">Usuario</p>
          {!ready ? (
            <p>Cargando…</p>
          ) : !data?.account ? (
            <p>Sin sesión.</p>
          ) : (
            <>
              <div className={row}><span>Nombre</span><span>{data.account.user.name}</span></div>
              <div className={row}><span>Correo</span><span className="break-all text-right">{data.account.user.email}</span></div>
              <div className={row}><span>Rol</span><span className="font-bold text-gold">{role}</span></div>
              <div className={row}><span>Correo verificado</span><span>{data.account.user.emailVerified ? "sí" : "no"}</span></div>
              <div className={row}><span>id</span><span className="break-all text-right text-white/70">{data.account.user.id}</span></div>
              <div className={row}><span>Permisos</span><span className="text-right">{Object.entries(data.account.permissions).filter(([, v]) => v).map(([k]) => k).join(", ") || "ninguno"}</span></div>
              <p className="mb-1 mt-3 font-bold text-gold">Sesión</p>
              <div className={row}><span>Creada</span><span>{fmt(data.account.session.createdAt)}</span></div>
              <div className={row}><span>Caduca</span><span>{fmt(data.account.session.expiresAt)}</span></div>
              <div className={row}><span>IP</span><span>{data.account.session.ip ?? "—"}</span></div>
              <div className={row}><span>Sesiones activas</span><span>{data.account.activeSessionsOfUser}</span></div>
              <p className="mt-1 text-white/60">Últimos accesos:</p>
              {data.account.recentLoginAttempts.map((a) => (
                <div key={a.createdAt} className={row}><span>{a.success ? "✓ correcto" : "✗ fallido"}</span><span>{fmt(a.createdAt)}</span></div>
              ))}
            </>
          )}

          <p className="mb-1.5 mt-3 font-bold text-gold">Entrar como (contraseña «test»)</p>
          <div className="flex flex-wrap gap-1.5">
            {QUICK_LOGINS.map((a) => (
              <button key={a.email} type="button" disabled={busy} className={btn} onClick={() => run(() => signIn(a.email, "test").then(load))}>
                {a.label}
              </button>
            ))}
            <button type="button" disabled={busy || !user} className={cn(btn, "border-gold/60 text-gold")} onClick={() => run(() => signOut().then(load))}>
              Cerrar sesión
            </button>
            <button type="button" disabled={busy} className={btn} onClick={() => run(load)}>
              Refrescar
            </button>
            <button type="button" className={btn} onClick={() => navigator.clipboard.writeText(JSON.stringify({ pathname, client, ...data }, null, 2))}>
              Copiar JSON
            </button>
          </div>
        </section>
      ) : null}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls={panelId}
        className="ml-auto flex min-h-11 items-center gap-2 rounded-full bg-cobalt-900 px-4 font-mono text-[0.78rem] font-bold text-white shadow-lg"
      >
        <span className="text-gold">DEV</span>
        <span>{user ? `${user.name} · ${role}` : "sin sesión"}</span>
      </button>
    </div>
  );
}

"use client";

import { useEffect, useId, useState } from "react";

import { useNotice } from "@/components/ui/Notice";
import { Switch } from "@/components/ui/Switch";

type State = {
  marketing: boolean;
  history: { granted: boolean; source: string; createdAt: string }[];
};

const SOURCE: Record<string, string> = { registro: "al crear tu cuenta", newsletter: "desde la web", perfil: "desde tu cuenta", baja: "con el enlace de baja" };
const fmt = (iso: string) => new Date(iso).toLocaleDateString("es-ES", { day: "numeric", month: "short", year: "numeric" });

/**
 * Permisos de comunicación (RGPD). Los correos del servicio (verificar correo, recuperar contraseña, pagos y acceso a
 * tus recetarios) son necesarios y no se pueden desactivar; las novedades comerciales requieren consentimiento y
 * se pueden dar o retirar aquí. Cada cambio queda en el histórico de consentimientos.
 */
export function Communications() {
  const [state, setState] = useState<State | null>(null);
  const [error, setError] = useState(false);
  const [saving, setSaving] = useState(false);
  const { notify } = useNotice();
  const descId = useId();

  async function load() {
    try {
      const res = await fetch("/api/account/communications", { cache: "no-store" });
      if (!res.ok) throw new Error();
      setState((await res.json()) as State);
    } catch {
      setError(true);
    }
  }

  useEffect(() => {
    // Lectura inicial del estado en el servidor (sistema externo).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, []);

  async function toggle(next: boolean) {
    setSaving(true);
    try {
      const res = await fetch("/api/account/communications", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ marketing: next }) });
      if (!res.ok) throw new Error();
      await load();
      notify({ message: next ? "¡Genial! Te avisaremos de las novedades." : "Listo, no recibirás más novedades." });
    } catch {
      notify({ message: "No hemos podido guardar el cambio. Inténtalo de nuevo." });
    } finally {
      setSaving(false);
    }
  }

  if (error) return <p role="alert" className="text-magenta">No hemos podido cargar tus preferencias. Recarga la página.</p>;
  if (!state) return <div aria-hidden="true" className="min-h-40" />;

  return (
    <div className="grid gap-6">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h3 className="font-bold text-cobalt">Novedades y nuevos recetarios</h3>
          <p id={descId} className="mt-1 text-[0.95rem] text-ink-soft">
            Te escribimos cuando publiquemos un recetario nuevo o tengamos alguna novedad. Sin spam, y con un enlace para darte de baja en cada correo.
          </p>
        </div>
        <Switch checked={state.marketing} onChange={toggle} disabled={saving} label="Recibir novedades y avisos de nuevos recetarios" describedBy={descId} />
      </div>

      <div className="rounded-2xl bg-rosa-200/50 p-4">
        <h3 className="font-bold text-cobalt">Correos del servicio</h3>
        <p className="mt-1 text-[0.95rem] text-ink-soft">
          Siempre te escribiremos para lo imprescindible: confirmar tu correo, recuperar tu contraseña, avisarte de tus pagos y darte acceso a tus recetarios. No se pueden desactivar.
        </p>
      </div>

      {state.history.length ? (
        <div>
          <h3 className="text-sm font-bold text-cobalt">Tu historial</h3>
          <ul className="mt-2 space-y-1 text-sm text-ink-soft">
            {state.history.map((h) => (
              <li key={h.createdAt}>
                {fmt(h.createdAt)} · {h.granted ? "Aceptaste" : "Retiraste"} las novedades {SOURCE[h.source] ?? ""}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}

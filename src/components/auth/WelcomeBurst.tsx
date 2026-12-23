"use client";

import { useEffect, useState, type CSSProperties } from "react";

import { HeartIcon } from "@/components/ui/Icons";

import { useSession } from "./SessionProvider";

/** Piezas de confeti con colores de marca. Valores fijos (no aleatorios) para que sea predecible. */
const COLORS = ["var(--color-gold)", "var(--color-rosa)", "var(--color-magenta)", "var(--color-cobalt)", "var(--color-celeste)"];
const CONFETTI = Array.from({ length: 22 }, (_, i) => ({
  c: COLORS[i % COLORS.length],
  x: ((i * 53) % 29) * 14 - 200, // -200 … 200 px
  up: -(40 + ((i * 37) % 11) * 11), // sube entre 40 y 150 px antes de caer
  r: (i % 2 ? 1 : -1) * (240 + ((i * 29) % 7) * 60),
  d: ((i * 17) % 9) * 0.05,
}));

const VISIBLE_MS = 5200;

/**
 * Animación de bienvenida al iniciar sesión, sin acción del usuario. Solo se dispara con un inicio de sesión
 * hecho en esta visita (no al recargar con la sesión ya guardada). Con reduced-motion solo se ve el aviso.
 */
export function WelcomeBurst() {
  const { user, welcome } = useSession();
  const [dismissed, setDismissed] = useState(0);

  useEffect(() => {
    if (!welcome) return;
    const t = window.setTimeout(() => setDismissed(welcome), VISIBLE_MS);
    return () => window.clearTimeout(t);
  }, [welcome]);

  if (!welcome || welcome === dismissed || !user) return null;

  return (
    <div
      key={welcome}
      className="pointer-events-none fixed inset-x-0 top-[calc(var(--header-h)+0.75rem)] z-[60] flex justify-center px-4"
    >
      <div className="relative">
        <p
          role="status"
          className="welcome-pill flex items-center gap-2.5 rounded-full bg-crema-50 px-5 py-3 font-bold text-cobalt shadow-lift"
        >
          <HeartIcon className="size-6 text-magenta" />
          <span>
            ¡Qué alegría verte, <span className="script text-[1.2em] text-magenta">{user.name}</span>!
          </span>
        </p>
        <div aria-hidden="true" className="absolute inset-0">
          {CONFETTI.map((p, i) => (
            <i
              key={i}
              className="confetti"
              style={{ "--c": p.c, "--x": `${p.x}px`, "--up": `${p.up}px`, "--r": `${p.r}deg`, "--d": `${p.d}s` } as CSSProperties}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

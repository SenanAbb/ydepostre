"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";

import { CloseIcon, HeartIcon } from "./Icons";

/** Piezas de confeti con colores de marca. Valores fijos (no aleatorios) para que sea predecible. */
const COLORS = ["var(--color-gold)", "var(--color-rosa)", "var(--color-magenta)", "var(--color-cobalt)", "var(--color-celeste)"];
const CONFETTI = Array.from({ length: 22 }, (_, i) => ({
  c: COLORS[i % COLORS.length],
  x: ((i * 53) % 29) * 14 - 200, // -200 … 200 px
  up: -(40 + ((i * 37) % 11) * 11), // sube entre 40 y 150 px antes de caer
  r: (i % 2 ? 1 : -1) * (240 + ((i * 29) % 7) * 60),
  d: ((i * 17) % 9) * 0.05,
}));

const DEFAULT_MS = 5200;
const LEAVE_MS = 250;

type NoticeInput = {
  message: ReactNode;
  /** Lluvia de confeti de marca (celebraciones). Con reduced-motion no se muestra. */
  confetti?: boolean;
  /** Milisegundos hasta que se cierra solo. */
  duration?: number;
};
type Active = NoticeInput & { id: number; leaving: boolean };
type NoticeApi = { notify: (n: NoticeInput) => void; dismiss: () => void };

const NoticeContext = createContext<NoticeApi | null>(null);

export function useNotice(): NoticeApi {
  const ctx = useContext(NoticeContext);
  if (!ctx) throw new Error("useNotice debe usarse dentro de <NoticeProvider>");
  return ctx;
}

/** Nombre de usuario con el estilo de la marca (letra manuscrita). El margen derecho evita que el signo pegue. */
export function ScriptName({ children }: { children: ReactNode }) {
  return <span className="script mr-0.5 text-[1.2em] text-magenta">{children}</span>;
}

/**
 * Avisos de la web: una píldora crema con corazón que baja desde arriba, se cierra sola o con la X.
 * Un aviso nuevo sustituye al anterior. Uso: `const { notify } = useNotice(); notify({ message: "…" })`.
 */
export function NoticeProvider({ children }: { children: ReactNode }) {
  const [active, setActive] = useState<Active | null>(null);
  const nextId = useRef(0);
  const timer = useRef<number | undefined>(undefined);

  const dismiss = useCallback(() => {
    window.clearTimeout(timer.current);
    setActive((a) => (a ? { ...a, leaving: true } : a));
    timer.current = window.setTimeout(() => setActive((a) => (a?.leaving ? null : a)), LEAVE_MS);
  }, []);

  const notify = useCallback(
    (n: NoticeInput) => {
      window.clearTimeout(timer.current);
      setActive({ ...n, id: ++nextId.current, leaving: false });
      timer.current = window.setTimeout(dismiss, n.duration ?? DEFAULT_MS);
    },
    [dismiss],
  );

  useEffect(() => () => window.clearTimeout(timer.current), []);
  const api = useMemo(() => ({ notify, dismiss }), [notify, dismiss]);

  return (
    <NoticeContext value={api}>
      {children}
      {active ? (
        <div
          key={active.id}
          className="pointer-events-none fixed inset-x-0 top-[calc(var(--header-h)+0.75rem)] z-[60] flex justify-center px-4"
        >
          <div className="relative max-w-full">
            <div
              role="status"
              data-leaving={active.leaving ? "" : undefined}
              className="notice pointer-events-auto flex items-center gap-2.5 rounded-full bg-crema-50 py-2.5 pl-5 pr-2 font-bold text-cobalt shadow-lift"
            >
              <HeartIcon className="size-6 shrink-0 text-magenta" />
              <span className="min-w-0">{active.message}</span>
              <button
                type="button"
                onClick={dismiss}
                aria-label="Cerrar aviso"
                className="relative grid size-8 shrink-0 place-items-center rounded-full text-cobalt/45 transition-colors before:absolute before:-inset-1.5 active:bg-cobalt/10 [@media(hover:hover)]:hover:bg-cobalt/10 [@media(hover:hover)]:hover:text-cobalt"
              >
                <CloseIcon className="size-4" />
              </button>
            </div>
            {active.confetti ? (
              <div aria-hidden="true" className="absolute inset-0">
                {CONFETTI.map((p, i) => (
                  <i
                    key={i}
                    className="confetti"
                    style={{ "--c": p.c, "--x": `${p.x}px`, "--up": `${p.up}px`, "--r": `${p.r}deg`, "--d": `${p.d}s` } as CSSProperties}
                  />
                ))}
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </NoticeContext>
  );
}

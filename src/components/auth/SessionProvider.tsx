"use client";

import { useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useMemo, useSyncExternalStore, type ReactNode } from "react";

import { ScriptName, useNotice } from "@/components/ui/Notice";
import type { SessionUser } from "@/lib/fake-auth";

/**
 * Sesión FALSA guardada en localStorage (solo para diseñar el front).
 * PENDIENTE DE BACK: sustituir por la sesión real (cookie httpOnly + lectura en servidor).
 */
const KEY = "ydp-demo-session";
const listeners = new Set<() => void>();

function subscribe(cb: () => void) {
  listeners.add(cb);
  window.addEventListener("storage", cb); // otras pestañas
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", cb);
  };
}
const read = () => window.localStorage.getItem(KEY);
const readServer = () => null;

function write(value: string | null) {
  if (value === null) window.localStorage.removeItem(KEY);
  else window.localStorage.setItem(KEY, value);
  listeners.forEach((cb) => cb());
}

const noopSubscribe = () => () => {};

type SessionApi = {
  user: SessionUser | null;
  /** false hasta hidratar: evita parpadeos de "sin sesión" en quien ya tiene sesión. */
  ready: boolean;
  signIn: (user: SessionUser) => void;
  signOut: () => void;
};

const SessionContext = createContext<SessionApi | null>(null);

export function useSession(): SessionApi {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error("useSession debe usarse dentro de <SessionProvider>");
  return ctx;
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const raw = useSyncExternalStore(subscribe, read, readServer);
  const user = useMemo<SessionUser | null>(() => {
    try {
      return raw ? (JSON.parse(raw) as SessionUser) : null;
    } catch {
      return null;
    }
  }, [raw]);

  const ready = useSyncExternalStore(noopSubscribe, () => true, () => false);
  const router = useRouter();
  const { notify } = useNotice();

  /** Inicia sesión y celebra con un aviso (sin acción del usuario: aparece ya en la pantalla en la que está). */
  const signIn = useCallback(
    (u: SessionUser) => {
      write(JSON.stringify(u));
      notify({
        confetti: true,
        message: (
          <>
            ¡Qué alegría verte, <ScriptName>{u.name}</ScriptName>!
          </>
        ),
      });
    },
    [notify],
  );
  /** Cierra la sesión y lleva a la home (las páginas de cuenta dejan de tener sentido sin sesión). */
  const signOut = useCallback(() => {
    const name = user?.name;
    write(null);
    router.push("/");
    notify({
      message: name ? (
        <>
          ¡Hasta pronto, <ScriptName>{name}</ScriptName>!
        </>
      ) : (
        "¡Hasta pronto!"
      ),
    });
  }, [router, notify, user]);
  const api = useMemo(() => ({ user, ready, signIn, signOut }), [user, ready, signIn, signOut]);

  return <SessionContext value={api}>{children}</SessionContext>;
}

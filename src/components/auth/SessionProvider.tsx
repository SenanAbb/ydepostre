"use client";

import { useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";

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
  /** Contador de inicios de sesión hechos en esta visita (dispara la animación de bienvenida). */
  welcome: number;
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
  const [welcome, setWelcome] = useState(0);
  const router = useRouter();

  const signIn = useCallback((u: SessionUser) => {
    write(JSON.stringify(u));
    setWelcome((n) => n + 1);
  }, []);
  /** Cierra la sesión y lleva a la home (las páginas de cuenta dejan de tener sentido sin sesión). */
  const signOut = useCallback(() => {
    write(null);
    router.push("/");
  }, [router]);
  const api = useMemo(() => ({ user, ready, welcome, signIn, signOut }), [user, ready, welcome, signIn, signOut]);

  return <SessionContext value={api}>{children}</SessionContext>;
}

"use client";

import { useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

import { ScriptName, useNotice } from "@/components/ui/Notice";
import { NETWORK_ERROR, sendJson } from "@/lib/api-client";
import type { SessionUser } from "@/lib/auth/types";

type LoginResult = { ok: true } | { ok: false; message: string; /** La cuenta está suspendida por su dueña: se puede reactivar. */ suspended?: boolean };
export type PersonData = { name: string; lastName1: string; lastName2: string; phone: string };
export type SignUpData = PersonData & { email: string; password: string; newsletter: boolean };
type SignUpResult = { ok: true; emailSent: boolean } | { ok: false; message: string };

type SessionApi = {
  user: SessionUser | null;
  /** false hasta saber si hay sesión (primera consulta al servidor): evita parpadeos de "sin sesión". */
  ready: boolean;
  /** Pide al servidor iniciar sesión. Si va bien, guarda el usuario y celebra con un aviso. */
  signIn: (email: string, password: string) => Promise<LoginResult>;
  /** Crea la cuenta, abre sesión y deja enviado el correo de verificación (`emailSent` dice si salió). */
  signUp: (data: SignUpData) => Promise<SignUpResult>;
  /** Guarda los datos personales de la cuenta actual. */
  updateProfile: (data: PersonData) => Promise<LoginResult>;
  /** Reenvía el correo de verificación de la sesión actual. Devuelve el mensaje para la usuaria. */
  resendVerification: () => Promise<{ ok: boolean; message: string; retryAfter?: number }>;
  /** Reactiva una cuenta suspendida (con sus credenciales) y entra. */
  reactivate: (email: string, password: string) => Promise<LoginResult>;
  /** Tras suspender o eliminar la cuenta en el servidor: olvida la sesión local y lleva a la home. */
  leave: (message: string) => Promise<void>;
  signOut: () => Promise<void>;
  /** Vuelve a leer la sesión del servidor (p. ej. tras verificar el correo). */
  refresh: () => Promise<void>;
};

const SessionContext = createContext<SessionApi | null>(null);

export function useSession(): SessionApi {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error("useSession debe usarse dentro de <SessionProvider>");
  return ctx;
}


/**
 * Sesión REAL: la cookie httpOnly la gestiona el servidor (/api/auth/*). Aquí solo se guarda en memoria
 * "quién soy" para pintar la interfaz; la autoridad es siempre el servidor.
 */
export function SessionProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [ready, setReady] = useState(false);
  const router = useRouter();
  const { notify } = useNotice();

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (!res.ok) throw new Error("me");
      const data = (await res.json()) as { user: SessionUser | null };
      setUser(data.user);
    } catch {
      setUser(null);
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    // Lectura inicial de la sesión (sistema externo: el servidor).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void refresh();
  }, [refresh]);

  /** Celebra la entrada; si el correo no está verificado, lo recuerda en el mismo aviso (sin ser invasivo). */
  const welcome = useCallback(
    (u: SessionUser) =>
      notify({
        confetti: true,
        duration: u.emailVerified ? undefined : 8000,
        message: (
          <>
            ¡Qué alegría verte, <ScriptName>{u.name}</ScriptName>!
            {u.emailVerified ? null : " Confirma tu correo para poder comprar."}
          </>
        ),
      }),
    [notify],
  );

  const signUp = useCallback<SessionApi["signUp"]>(async (data) => {
    const res = await sendJson<{ user: SessionUser; emailSent: boolean }>("/api/auth/register", { ...data, terms: true });
    if (!res.ok || !res.data.user) return { ok: false, message: res.data.message ?? NETWORK_ERROR };
    setUser(res.data.user);
    return { ok: true, emailSent: Boolean(res.data.emailSent) };
  }, []);

  const updateProfile = useCallback<SessionApi["updateProfile"]>(async (data) => {
    const res = await sendJson<{ user: SessionUser }>("/api/account/profile", data, "PATCH");
    if (!res.ok || !res.data.user) return { ok: false, message: res.data.message ?? NETWORK_ERROR };
    setUser(res.data.user);
    return { ok: true };
  }, []);

  const resendVerification = useCallback<SessionApi["resendVerification"]>(async () => {
    const res = await sendJson<{ status: string; retryAfter: number }>("/api/auth/resend-verification");
    if (res.data.status === "already_verified") {
      await refresh();
      return { ok: true, message: "Tu correo ya estaba confirmado." };
    }
    if (res.ok) return { ok: true, message: "Te hemos enviado un correo nuevo. Revisa también el spam.", retryAfter: res.data.retryAfter };
    return { ok: false, message: res.data.message ?? NETWORK_ERROR, retryAfter: res.data.retryAfter };
  }, [refresh]);

  const signIn = useCallback<SessionApi["signIn"]>(
    async (email, password) => {
      const res = await sendJson<{ user: SessionUser }>("/api/auth/login", { email, password });
      if (!res.ok || !res.data.user) return { ok: false, message: res.data.message ?? NETWORK_ERROR, suspended: res.data.error === "account_suspended" };
      setUser(res.data.user);
      welcome(res.data.user);
      return { ok: true };
    },
    [welcome],
  );

  const reactivate = useCallback<SessionApi["reactivate"]>(
    async (email, password) => {
      const res = await sendJson<{ user: SessionUser }>("/api/auth/reactivate", { email, password });
      const reactivated = res.data.user;
      if (!res.ok || !reactivated) return { ok: false, message: res.data.message ?? NETWORK_ERROR };
      setUser(reactivated);
      notify({ confetti: true, message: <>¡Bienvenida de vuelta, <ScriptName>{reactivated.name}</ScriptName>! Tu cuenta está activa otra vez.</> });
      return { ok: true };
    },
    [notify],
  );

  const leave = useCallback<SessionApi["leave"]>(
    async (message) => {
      await refresh();
      router.push("/");
      notify({ message, duration: 8000 });
    },
    [refresh, router, notify],
  );

  /** Cierra la sesión en el servidor y lleva a la home (las páginas de cuenta dejan de tener sentido sin sesión). */
  const signOut = useCallback(async () => {
    const name = user?.name;
    if (!(await sendJson("/api/auth/logout")).ok) {
      // El servidor no confirmó: se mantiene la sesión en pantalla para no mostrar algo que no es verdad.
      notify({ message: NETWORK_ERROR });
      return;
    }
    setUser(null);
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

  const api = useMemo(() => ({ user, ready, signIn, signUp, updateProfile, resendVerification, reactivate, leave, signOut, refresh }), [user, ready, signIn, signUp, updateProfile, resendVerification, reactivate, leave, signOut, refresh]);
  return <SessionContext value={api}>{children}</SessionContext>;
}

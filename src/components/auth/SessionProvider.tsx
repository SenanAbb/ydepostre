"use client";

import { useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

import { ScriptName, useNotice } from "@/components/ui/Notice";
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
  resendVerification: () => Promise<{ ok: boolean; message: string }>;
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

const GENERIC_ERROR = "No hemos podido conectar. Inténtalo de nuevo en un momento.";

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

  const signUp = useCallback<SessionApi["signUp"]>(
    async (data) => {
      try {
        const res = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...data, terms: true }),
        });
        const body = (await res.json()) as { user?: SessionUser; emailSent?: boolean; message?: string };
        if (!res.ok || !body.user) return { ok: false, message: body.message ?? GENERIC_ERROR };
        setUser(body.user);
        return { ok: true, emailSent: Boolean(body.emailSent) };
      } catch {
        return { ok: false, message: GENERIC_ERROR };
      }
    },
    [],
  );

  const updateProfile = useCallback<SessionApi["updateProfile"]>(async (data) => {
    try {
      const res = await fetch("/api/account/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const body = (await res.json()) as { user?: SessionUser; message?: string };
      if (!res.ok || !body.user) return { ok: false, message: body.message ?? GENERIC_ERROR };
      setUser(body.user);
      return { ok: true };
    } catch {
      return { ok: false, message: GENERIC_ERROR };
    }
  }, []);

  const resendVerification = useCallback<SessionApi["resendVerification"]>(async () => {
    try {
      const res = await fetch("/api/auth/resend-verification", { method: "POST" });
      const body = (await res.json()) as { status?: string; message?: string };
      if (body.status === "already_verified") {
        await refresh();
        return { ok: true, message: "Tu correo ya estaba confirmado." };
      }
      if (res.ok) return { ok: true, message: "Te hemos enviado un correo nuevo. Revisa también el spam." };
      return { ok: false, message: body.message ?? GENERIC_ERROR };
    } catch {
      return { ok: false, message: GENERIC_ERROR };
    }
  }, [refresh]);

  const signIn = useCallback<SessionApi["signIn"]>(
    async (email, password) => {
      try {
        const res = await fetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
        });
        const data = (await res.json()) as { user?: SessionUser; message?: string; error?: string };
        if (!res.ok || !data.user) return { ok: false, message: data.message ?? GENERIC_ERROR, suspended: data.error === "account_suspended" };
        setUser(data.user);
        welcome(data.user);
        return { ok: true };
      } catch {
        return { ok: false, message: GENERIC_ERROR };
      }
    },
    [welcome],
  );

  const reactivate = useCallback<SessionApi["reactivate"]>(
    async (email, password) => {
      try {
        const res = await fetch("/api/auth/reactivate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) });
        const data = (await res.json()) as { user?: SessionUser; message?: string };
        if (!res.ok || !data.user) return { ok: false, message: data.message ?? GENERIC_ERROR };
        setUser(data.user);
        notify({ confetti: true, message: <>¡Bienvenida de vuelta, <ScriptName>{data.user.name}</ScriptName>! Tu cuenta está activa otra vez.</> });
        return { ok: true };
      } catch {
        return { ok: false, message: GENERIC_ERROR };
      }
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
    try {
      const res = await fetch("/api/auth/logout", { method: "POST" });
      if (!res.ok) throw new Error("logout");
    } catch {
      // El servidor no confirmó: se mantiene la sesión en pantalla para no mostrar algo que no es verdad.
      notify({ message: GENERIC_ERROR });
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

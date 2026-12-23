"use client";

import { useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";

import { Modal } from "@/components/ui/Modal";

import { ForgotForm } from "./ForgotForm";
import { LoginForm } from "./LoginForm";
import { useSession } from "./SessionProvider";
import { RegisterForm } from "./RegisterForm";
import type { AuthView } from "./types";

type AuthModalApi = { openAuth: (view?: AuthView) => void };

const AuthModalContext = createContext<AuthModalApi | null>(null);

/** Abre el modal de acceso desde cualquier componente cliente: `openAuth("register")`. */
export function useAuthModal(): AuthModalApi {
  const ctx = useContext(AuthModalContext);
  if (!ctx) throw new Error("useAuthModal debe usarse dentro de <AuthModalProvider>");
  return ctx;
}

const TITLE_ID = "auth-title";

const VIEWS = {
  login: LoginForm,
  register: RegisterForm,
  forgot: ForgotForm,
} as const;

/**
 * Un único modal de acceso para toda la web (login, registro y recuperar contraseña).
 * `session` cambia en cada apertura: remonta el formulario y lo deja limpio.
 * Con la sesión ya iniciada el modal nunca se abre: lleva a la home y refresca la app (es lo que ocurre, por ejemplo,
 * al pulsar «Entrar» en una pestaña antigua donde ya se había entrado en otra).
 */
export function AuthModalProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<AuthView>("login");
  const [session, setSession] = useState(0);
  const { user } = useSession();
  const router = useRouter();

  const openAuth = useCallback(
    (next: AuthView = "login") => {
      if (user) {
        router.push("/");
        router.refresh();
        return;
      }
      setView(next);
      setSession((n) => n + 1);
      setOpen(true);
    },
    [user, router],
  );
  const close = useCallback(() => setOpen(false), []);
  const api = useMemo(() => ({ openAuth }), [openAuth]);

  const View = VIEWS[view];

  return (
    <AuthModalContext value={api}>
      {children}
      <Modal open={open} onClose={close} labelledBy={TITLE_ID}>
        <View key={`${session}-${view}`} titleId={TITLE_ID} onSwitch={setView} onClose={close} />
      </Modal>
    </AuthModalContext>
  );
}

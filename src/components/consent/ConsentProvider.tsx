"use client";

import { createContext, useCallback, useContext, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";

import { readConsent, subscribeConsent, writeConsent, type Consent } from "@/lib/consent";

import { CookieBanner } from "./CookieBanner";

type ConsentApi = {
  /** `undefined` mientras se hidrata, `null` si aún no ha decidido. */
  consent: Consent | null | undefined;
  /** Vuelve a mostrar el aviso para cambiar la decisión (enlace del pie). */
  openPreferences: () => void;
};

const ConsentContext = createContext<ConsentApi | null>(null);

export function useConsent(): ConsentApi {
  const ctx = useContext(ConsentContext);
  if (!ctx) throw new Error("useConsent debe usarse dentro de <ConsentProvider>");
  return ctx;
}

/** ¿Ha aceptado la analítica? Cargar cualquier script de medición SOLO si es `true`. */
export const useAnalyticsConsent = () => useConsent().consent?.analytics === true;

export function ConsentProvider({ children }: { children: ReactNode }) {
  const consent = useSyncExternalStore(subscribeConsent, readConsent, () => undefined);
  const [reopened, setReopened] = useState(false);

  const openPreferences = useCallback(() => setReopened(true), []);
  const decide = useCallback((analytics: boolean) => {
    writeConsent(analytics);
    setReopened(false);
  }, []);
  const api = useMemo(() => ({ consent, openPreferences }), [consent, openPreferences]);

  return (
    <ConsentContext value={api}>
      {children}
      {consent !== undefined && (consent === null || reopened) ? (
        <CookieBanner current={consent} onAccept={() => decide(true)} onReject={() => decide(false)} />
      ) : null}
    </ConsentContext>
  );
}

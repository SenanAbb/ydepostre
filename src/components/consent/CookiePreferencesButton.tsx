"use client";

import { useConsent } from "./ConsentProvider";

/** Botón para volver a abrir el aviso de cookies y cambiar la decisión (obligatorio poder retirarla en cualquier momento). */
export function CookiePreferencesButton({ className }: { className?: string }) {
  const { openPreferences } = useConsent();
  return (
    <button type="button" onClick={openPreferences} className={className}>
      Preferencias de cookies
    </button>
  );
}

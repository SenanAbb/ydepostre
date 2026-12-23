"use client";

import { useEffect, useRef, useState } from "react";

export type RequestStatus = "idle" | "sending" | "done";

/**
 * Simula una petición al servidor (el back aún no existe) para poder diseñar los estados
 * de carga y éxito. Se sustituirá por la llamada real (server action o fetch).
 */
export function useMockRequest(delayMs = 900) {
  const [status, setStatus] = useState<RequestStatus>("idle");
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  /** `resolve` (opcional) decide el resultado: si devuelve `false` la petición "falla" y vuelve a `idle`. */
  const send = (resolve?: () => boolean | void) => {
    setStatus("sending");
    timer.current = window.setTimeout(() => setStatus(resolve?.() === false ? "idle" : "done"), delayMs);
  };

  return { status, send };
}

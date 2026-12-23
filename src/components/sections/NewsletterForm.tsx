"use client";

import { useId, useState, type FormEvent } from "react";

import { Button } from "@/components/ui/Button";
import { CheckIcon } from "@/components/ui/Icons";
import { cn } from "@/lib/cn";

type Status = "idle" | "sending" | "done";
type Errors = { email?: string; consent?: string };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Formulario de newsletter (solo front).
 * PENDIENTE DE BACK — flujo "newsletter-subscribe": validar en servidor, guardar el consentimiento
 * (fecha, texto, versión), doble opt-in por email y baja. Ver docs/flujos-pendientes-back.md.
 * El consentimiento comercial es una casilla EXPLÍCITA, separada y sin marcar (RGPD).
 */
export function NewsletterForm() {
  const uid = useId();
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<Errors>({});

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const email = String(data.get("email") ?? "").trim();
    const next: Errors = {};
    if (!EMAIL_RE.test(email)) next.email = "Escribe un correo válido, por ejemplo tu@correo.com.";
    if (!data.get("consent")) next.consent = "Marca la casilla para poder avisarte.";
    setErrors(next);
    if (Object.keys(next).length) return;

    setStatus("sending");
    window.setTimeout(() => setStatus("done"), 900); // simulación: sin backend
  }

  if (status === "done") {
    return (
      <div role="status" className="enter mt-8 rounded-(--radius-card) border border-white/25 bg-white/10 p-6 text-center">
        <span className="mx-auto grid size-12 place-items-center rounded-full bg-gold-300 text-cobalt-900">
          <CheckIcon className="size-6" />
        </span>
        <p className="mt-3 text-lg font-semibold text-crema-50">¡Ya casi! Revisa tu correo</p>
        <p className="mt-1 text-sm text-rosa-200">Te he enviado un mensaje para confirmar tu suscripción.</p>
      </div>
    );
  }

  const emailId = `${uid}-email`;
  const consentId = `${uid}-consent`;
  const field = "w-full rounded-full border-2 bg-white/10 px-5 py-3.5 text-crema-50 placeholder:text-rosa-200/80";

  return (
    <form onSubmit={onSubmit} noValidate className="mt-8 text-left">
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="flex-1">
          <label htmlFor={emailId} className="sr-only">
            Tu correo
          </label>
          <input
            id={emailId}
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            placeholder="tu@correo.com"
            aria-invalid={errors.email ? true : undefined}
            aria-describedby={errors.email ? `${emailId}-err` : undefined}
            className={cn(field, errors.email ? "border-gold-300" : "border-white/40")}
          />
        </div>
        <Button type="submit" variant="sell" size="lg" aria-disabled={status === "sending"} disabled={status === "sending"}>
          {status === "sending" ? "Enviando…" : "Apuntarme"}
        </Button>
      </div>
      <p id={`${emailId}-err`} aria-live="polite" className="mt-2 min-h-5 px-2 text-sm text-gold-300">
        {errors.email}
      </p>

      <label htmlFor={consentId} className="mt-2 flex cursor-pointer items-start gap-3 text-[0.9rem] leading-snug text-rosa-200">
        <input
          id={consentId}
          name="consent"
          type="checkbox"
          aria-invalid={errors.consent ? true : undefined}
          aria-describedby={errors.consent ? `${consentId}-err` : undefined}
          className="mt-0.5 size-5 shrink-0 cursor-pointer accent-gold"
        />
        <span>
          Quiero recibir por email avisos de nuevos recetarios y novedades comerciales. Puedes darte de baja cuando
          quieras. Más información en la{" "}
          <a href="/privacidad" className="font-semibold text-gold-300 underline underline-offset-2">
            política de privacidad
          </a>
          .
        </span>
      </label>
      <p id={`${consentId}-err`} aria-live="polite" className="mt-2 min-h-5 px-1 text-sm text-gold-300">
        {errors.consent}
      </p>
    </form>
  );
}

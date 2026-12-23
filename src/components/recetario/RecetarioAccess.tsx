"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";

import { useAuthModal } from "@/components/auth/AuthModal";
import { useSession } from "@/components/auth/SessionProvider";
import { UnverifiedWarning } from "@/components/auth/UnverifiedWarning";
import { Button, ButtonLink } from "@/components/ui/Button";
import { CheckIcon } from "@/components/ui/Icons";
import { Modal } from "@/components/ui/Modal";
import { useNotice } from "@/components/ui/Notice";
import { Price } from "@/components/ui/Price";
import { cn } from "@/lib/cn";
import { PAYMENT_METHODS, type Recetario } from "@/lib/content";
import { fmtUsd } from "@/lib/format";

import { DownloadButton } from "./DownloadButton";
import { useAccess } from "./useAccess";

const noopSubscribe = () => () => {};

/**
 * Panel de acceso del recetario: según quién mira, compra (invitada o con sesión), descarga o estado del pago.
 * En pantallas pequeñas, cuando el panel sale de vista, una barra fija abajo mantiene la acción a mano.
 * PENDIENTE DE BACK: el checkout de doble vía (Stripe/PayPal y Pago Móvil/Zelle/USDT) aún no está diseñado;
 * "Comprar" abre un aviso provisional.
 */
export function RecetarioAccess({ r, preview = false }: { r: Recetario; preview?: boolean }) {
  const real = useAccess(r.slug);
  // En la vista previa de un borrador se ve la ficha como la vería quien aún no lo tiene, sin acciones.
  const access = preview ? ({ kind: "buyer" } as const) : real;
  const { user } = useSession();
  const { openAuth } = useAuthModal();
  const { notify } = useNotice();
  const [checkout, setCheckout] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const [panelVisible, setPanelVisible] = useState(true);
  // La barra fija va en <body>: dentro de la página, la animación de entrada crea un contenedor que la descoloca.
  const mounted = useSyncExternalStore(noopSubscribe, () => true, () => false);

  useEffect(() => {
    const el = panelRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setPanelVisible(e.isIntersecting), { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const unverified = Boolean(user && !user.emailVerified);
  // Sin correo confirmado se puede mirar, pero no comprar (el servidor lo volverá a exigir en el checkout).
  const buy = () => {
    if (preview) return;
    if (access.kind === "guest") return openAuth("register");
    if (unverified) return notify({ message: "Confirma tu correo para poder comprar. Te lo hemos enviado al registrarte.", duration: 7000 });
    setCheckout(true);
  };
  const buyLabel = access.kind === "guest" ? "Crear cuenta y comprar" : "Comprar recetario";
  const hasBar = !preview && (access.kind === "guest" || access.kind === "buyer" || access.kind === "ready");

  return (
    <>
      <div ref={panelRef} className="card p-5 sm:p-6">
        {access.kind === "ready" || access.kind === "verifying" ? (
          <p className="text-sm text-ink-soft">
            Tu recetario · {access.via} · {access.date}
          </p>
        ) : (
          <Price usd={r.usd} oldUsd={r.oldUsd} />
        )}

        <div className="mt-5 min-h-14">
          {access.kind === "ready" ? (
            <>
              <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-cobalt">
                <CheckIcon className="size-4" /> Ya es tuyo: descárgalo cuando quieras
              </p>
              <DownloadButton r={r} className="w-full" />
            </>
          ) : access.kind === "verifying" ? (
            <p className="rounded-2xl bg-gold-300/40 px-4 py-3 text-sm font-semibold text-cobalt-900">
              Verificando tu pago. Te avisamos por correo en cuanto lo confirmemos y podrás descargarlo.
            </p>
          ) : access.kind === "loading" ? null : (
            <>
              <UnverifiedWarning className="mb-3" />
              <Button variant="sell" size="lg" className="w-full" onClick={buy} disabled={preview}>
                {buyLabel}
              </Button>
              {access.kind === "guest" ? (
                <p className="mt-3 text-center text-sm text-ink-soft">
                  ¿Ya tienes cuenta?{" "}
                  <button
                    type="button"
                    className="inline-flex min-h-11 items-center px-1 font-semibold text-cobalt underline underline-offset-2"
                    onClick={() => openAuth("login")}
                  >
                    Entra
                  </button>
                </p>
              ) : null}
            </>
          )}
        </div>

        {access.kind === "ready" || access.kind === "verifying" ? null : (
          <ul className="mt-5 space-y-2 border-t border-ink/10 pt-4 text-sm text-ink-soft">
            <li className="flex gap-2">
              <CheckIcon className="mt-0.5 size-4 shrink-0 text-cobalt" /> PDF tuyo para siempre
            </li>
            <li className="flex gap-2">
              <CheckIcon className="mt-0.5 size-4 shrink-0 text-cobalt" /> Pago único, sin suscripción
            </li>
            <li className="flex gap-2">
              <CheckIcon className="mt-0.5 size-4 shrink-0 text-cobalt" /> {PAYMENT_METHODS.join(", ")}
            </li>
          </ul>
        )}
        {access.kind === "ready" ? (
          <ButtonLink href="/mis-recetarios" variant="ghost" className="mt-4 w-full">
            Ver todos mis recetarios
          </ButtonLink>
        ) : null}
      </div>

      {/* Barra fija (solo móvil/tableta): sube por encima de la barra inferior de la cuenta si hay sesión. */}
      {hasBar && mounted
        ? createPortal(
        <div
          aria-hidden={panelVisible}
          inert={panelVisible}
          className={cn(
            "fixed inset-x-3 z-30 mx-auto flex max-w-[26rem] items-center gap-3 rounded-full bg-crema-50 py-2 pl-5 pr-2 shadow-[0_14px_32px_-12px_rgb(46_65_181/0.5),0_0_0_1px_rgb(38_42_58/0.06)] transition duration-300 lg:hidden",
            !panelVisible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-6 opacity-0",
          )}
          style={{ bottom: user ? "calc(5.25rem + env(safe-area-inset-bottom))" : "calc(0.75rem + env(safe-area-inset-bottom))" }}
        >
          {access.kind === "ready" ? (
            <DownloadButton r={r} size="md" className="w-full" />
          ) : (
            <>
              <span className="min-w-0 flex-1 leading-tight">
                <span className="block text-lg font-bold text-magenta">{fmtUsd(r.usd)}</span>
                <span className="block truncate text-xs text-ink-soft">{r.title}</span>
              </span>
              <Button variant="sell" size="md" className="shrink-0" onClick={buy}>
                Comprar
              </Button>
            </>
          )}
        </div>,
            document.body,
          )
        : null}

      <Modal open={checkout} onClose={() => setCheckout(false)} labelledBy="checkout-title">
        <h2 id="checkout-title" className="text-h3">
          El pago llega pronto
        </h2>
        <p className="mt-2 text-ink-soft">
          Estamos terminando el pago de <strong>{r.title}</strong>. Pronto podrás elegir entre {PAYMENT_METHODS.join(", ")}.
        </p>
        <Button variant="primary" className="mt-6 w-full" onClick={() => setCheckout(false)}>
          Entendido
        </Button>
      </Modal>
    </>
  );
}

"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";

import { useAuthModal } from "@/components/auth/AuthModal";
import { useSession } from "@/components/auth/SessionProvider";
import { UnverifiedWarning } from "@/components/auth/UnverifiedWarning";
import { Button, ButtonLink } from "@/components/ui/Button";
import { CheckIcon } from "@/components/ui/Icons";
import { useNotice } from "@/components/ui/Notice";
import { Price } from "@/components/ui/Price";
import { cn } from "@/lib/cn";
import { PAYMENT_METHODS, type Recetario } from "@/lib/content";
import { fmtUsd } from "@/lib/format";

import { announceLibraryChange } from "@/components/account/useLibrary";
import { sendJson } from "@/lib/api-client";

import { CheckoutModal } from "./CheckoutModal";
import { UnlockRequestModal } from "./UnlockRequestModal";
import { DownloadButton } from "./DownloadButton";
import { useAccess } from "./useAccess";

const noopSubscribe = () => () => {};

/**
 * Panel de acceso del recetario: según quién mira, compra (invitada o con sesión), descarga o estado del pago.
 * En pantallas pequeñas, cuando el panel sale de vista, una barra fija abajo mantiene la acción a mano.
 * "Comprar" abre la elección de divisa y lleva a Stripe Checkout; al volver (`?pago=ok&session_id=…`) se confirma el pago
 * contra Stripe. «Ya pagué por otro medio» abre el desbloqueo con comprobante (revisión manual del admin).
 */
export function RecetarioAccess({ r, preview = false }: { r: Recetario; preview?: boolean }) {
  const real = useAccess(r.slug);
  // En la vista previa de un borrador se ve la ficha como la vería quien aún no lo tiene, sin acciones.
  const access = preview ? ({ kind: "buyer" } as const) : real;
  const { user } = useSession();
  const { openAuth } = useAuthModal();
  const { notify } = useNotice();
  const [checkout, setCheckout] = useState(false);
  const [unlock, setUnlock] = useState(false);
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

  // Vuelta de Stripe: la URL solo dice «mira este pago»; el servidor lo confirma consultando a Stripe.
  useEffect(() => {
    if (preview || !user) return;
    const params = new URLSearchParams(window.location.search);
    const result = params.get("pago");
    if (!result) return;
    const sessionId = params.get("session_id");
    window.history.replaceState(null, "", window.location.pathname);
    if (result === "cancelado") return notify({ message: "Has cancelado el pago. No se ha cobrado nada." });
    if (result !== "ok" || !sessionId) return;
    void sendJson<{ status: string }>("/api/payments/confirm", { sessionId }).then((res) => {
      if (res.data.status === "paid") {
        announceLibraryChange();
        notify({ message: "¡Pago recibido! Ya puedes descargar tu recetario.", duration: 8000 });
      } else if (res.data.status === "pending") {
        notify({ message: "Tu pago se está procesando. Te lo activaremos en cuanto se confirme.", duration: 8000 });
      } else {
        notify({ message: "No hemos podido confirmar el pago. Si te han cobrado, escríbenos y lo resolvemos.", duration: 9000 });
      }
    });
  }, [preview, user, notify]);

  const unverified = Boolean(user && !user.emailVerified);
  // Sin correo confirmado se puede mirar, pero no comprar (el servidor lo volverá a exigir en el checkout).
  const buy = () => {
    if (preview) return;
    if (access.kind === "guest") return openAuth("register");
    if (unverified) return notify({ message: "Confirma tu correo para poder comprar. Te lo hemos enviado al registrarte.", duration: 7000 });
    setCheckout(true);
  };
  const requestUnlock = () => {
    if (preview) return;
    if (unverified) return notify({ message: "Confirma tu correo para poder pedirlo. Te lo hemos enviado al registrarte.", duration: 7000 });
    setUnlock(true);
  };
  const buyLabel = access.kind === "guest" ? "Crear cuenta y comprar" : "Comprar recetario";
  const hasBar = !preview && (access.kind === "guest" || access.kind === "buyer" || access.kind === "ready");

  return (
    <>
      <div ref={panelRef} className="card p-5 sm:p-6">
        {access.kind === "ready" ? (
          <p className="text-sm text-ink-soft">
            Tu recetario · {access.via} · {access.date}
          </p>
        ) : access.kind === "verifying" || access.kind === "revoked" ? null : (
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
              Estamos revisando tu comprobante. Te avisamos aquí y por correo en cuanto lo confirmemos y podrás descargarlo.
            </p>
          ) : access.kind === "revoked" ? (
            <p className="rounded-2xl bg-magenta/10 px-4 py-3 text-sm font-semibold text-magenta">
              Tu acceso a este recetario está suspendido. Mira el motivo en tus notificaciones o escríbenos si crees que es un error.
            </p>
          ) : access.kind === "loading" ? null : (
            <>
              <UnverifiedWarning className="mb-3" />
              <Button variant="sell" size="lg" className="w-full" onClick={buy} disabled={preview}>
                {buyLabel}
              </Button>
              {access.kind === "buyer" ? (
                <button type="button" onClick={requestUnlock} disabled={preview} className="mt-2 inline-flex min-h-11 w-full items-center justify-center rounded-full px-4 text-sm font-semibold text-cobalt underline underline-offset-4">
                  Ya pagué por otro medio
                </button>
              ) : null}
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

        {access.kind === "ready" || access.kind === "verifying" || access.kind === "revoked" ? null : (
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

      <CheckoutModal r={r} open={checkout} onClose={() => setCheckout(false)} />
      <UnlockRequestModal r={r} open={unlock} onClose={() => setUnlock(false)} />
    </>
  );
}

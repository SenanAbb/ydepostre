import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";

import logo from "@/assets/brand/logotipo-horizontal.svg";
import { AuthTrigger } from "@/components/auth/AuthTrigger";
import { CookiePreferencesButton } from "@/components/consent/CookiePreferencesButton";
import { InstagramIcon, WhatsAppIcon } from "@/components/ui/Icons";
import { FOOTER_COLS, INSTAGRAM, POSTRES_MENU } from "@/lib/content";
import { WHATSAPP, whatsappUrl } from "@/lib/site";

import { CopyrightYear } from "./CopyrightYear";

const linkClass = "flex min-h-11 items-center text-[0.95rem] text-on-cobalt-soft transition-colors hover:text-white";

/** Pie de página. PLACEHOLDER-PROD: links definitivos y datos de contacto pendientes de la clienta. */
export function Footer() {
  return (
    <footer data-surface="cobalt-900" data-placeholder className="pb-6 pt-[calc(3rem+55px*var(--gfx-k))]">
      <div className="wrap">
        <div className="grid grid-cols-2 gap-x-6 gap-y-8 lg:grid-cols-[1.6fr_1fr_1fr_1fr]">
          <div className="col-span-2 lg:col-span-1">
            <Image src={logo} alt="¿Y de Postre?" className="mb-4 h-12 w-auto brightness-0 invert" />
            <p className="max-w-[30ch] text-[0.95rem]">
              Recetarios artesanales en PDF, hechos con tradición y cariño de familia.
            </p>
            <a
              href={INSTAGRAM.url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 flex min-h-11 w-fit items-center gap-2 text-[0.95rem] text-on-cobalt-soft transition-colors hover:text-white"
            >
              <InstagramIcon className="size-5" />
              {INSTAGRAM.handle}
              <span className="sr-only">(se abre en otra pestaña)</span>
            </a>
            <a
              href={whatsappUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-11 w-fit items-center gap-2 text-[0.95rem] text-on-cobalt-soft transition-colors hover:text-white"
            >
              <WhatsAppIcon className="size-5" />
              {WHATSAPP.display ?? "Escríbenos por WhatsApp"}
              <span className="sr-only">(WhatsApp, se abre en otra pestaña)</span>
            </a>
            <a
              href={POSTRES_MENU.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-11 w-fit items-center text-[0.95rem] text-on-cobalt-soft underline-offset-2 transition-colors hover:text-white hover:underline"
            >
              {POSTRES_MENU.label}
              <span className="sr-only">(se abre en otra pestaña)</span>
            </a>
          </div>
          {FOOTER_COLS.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <h2 className="mb-3 text-[0.8rem] font-bold uppercase tracking-[0.16em] text-gold-300">
                {col.title}
              </h2>
              <ul>
                {col.links.map((link) => (
                  <li key={link.label}>
                    {"auth" in link ? (
                      <AuthTrigger view={link.auth} className={`${linkClass} w-full text-left`}>
                        {link.label}
                      </AuthTrigger>
                    ) : (
                      <Link href={link.href} className={linkClass}>
                        {link.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-8 flex flex-col gap-3 border-t border-white/15 pt-6 text-sm sm:flex-row sm:items-center sm:justify-between">
          <p>
            ©{" "}
            <Suspense fallback={null}>
              <CopyrightYear />
            </Suspense>{" "}
            ¿Y de Postre? · Todos los derechos reservados
          </p>
          <ul className="flex flex-wrap gap-x-5">
            <li>
              <Link href="/privacidad" className="flex min-h-11 items-center hover:text-white">
                Política de privacidad
              </Link>
            </li>
            <li>
              <Link href="/aviso-legal" className="flex min-h-11 items-center hover:text-white">
                Aviso legal
              </Link>
            </li>
            <li>
              <Link href="/cookies" className="flex min-h-11 items-center hover:text-white">
                Política de cookies
              </Link>
            </li>
            <li>
              <CookiePreferencesButton className="flex min-h-11 items-center hover:text-white" />
            </li>
          </ul>
        </div>
        <p className="mt-2 text-sm">
          Diseñado por{" "}
          <a href="https://www.sananabbasov.dev/" target="_blank" rel="noopener" className="inline-flex min-h-11 items-center font-semibold underline-offset-4 hover:text-white hover:underline">
            Sanan Abbasov
          </a>
        </p>
      </div>
    </footer>
  );
}

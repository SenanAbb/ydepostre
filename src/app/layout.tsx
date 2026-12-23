import type { Metadata, Viewport } from "next";
import { Montserrat_Alternates } from "next/font/google";
import localFont from "next/font/local";

import { AuthModalProvider } from "@/components/auth/AuthModal";
import { SessionProvider } from "@/components/auth/SessionProvider";
import { NoticeProvider } from "@/components/ui/Notice";
import { BottomNav } from "@/components/layout/BottomNav";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";

import "./globals.css";

/** Cuerpo y UI: Montserrat Alternates en sus pesos reales (evita la negrita sintética). */
const montserrat = Montserrat_Alternates({
  variable: "--font-montserrat",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

/** Titulares script de marca. */
const pacifico = localFont({
  src: "../fonts/Pacifico.ttf",
  variable: "--font-pacifico",
  weight: "400",
  display: "swap",
});

const description =
  "Recetarios en PDF de postres artesanales. Tradición de familia, paso a paso, para que te salgan como en casa.";

export const metadata: Metadata = {
  title: { default: "¿Y de Postre? — Recetarios artesanales en PDF", template: "%s · ¿Y de Postre?" },
  description,
  openGraph: {
    title: "¿Y de Postre? — Recetarios artesanales en PDF",
    description,
    locale: "es_ES",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#FAF1E0",
  width: "device-width",
  initialScale: 1,
};

/** Marca el documento como "con JS" antes del primer pintado: los revelados solo ocultan si hay JS. */
const jsFlag = `document.documentElement.classList.add("js")`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${montserrat.variable} ${pacifico.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: jsFlag }} />
      </head>
      <body data-env={process.env.NODE_ENV === "production" ? "prod" : "dev"}>
        <a href="#contenido" className="skip-link">
          Saltar al contenido
        </a>
        {/* Centinela para saber si la página ha hecho scroll (la cabecera lo observa) */}
        <div id="top-sentinel" aria-hidden="true" className="pointer-events-none absolute left-0 top-0 h-10 w-px" />
        <NoticeProvider>
        <SessionProvider>
          <AuthModalProvider>
            <Header />
            {children}
            <Footer />
            <BottomNav />
          </AuthModalProvider>
        </SessionProvider>
        </NoticeProvider>
      </body>
    </html>
  );
}

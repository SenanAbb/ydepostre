import type { Metadata, Viewport } from "next";
import { Montserrat_Alternates } from "next/font/google";
import localFont from "next/font/local";

import { ConsentProvider } from "@/components/consent/ConsentProvider";
import { AuthModalProvider } from "@/components/auth/AuthModal";
import { SessionProvider } from "@/components/auth/SessionProvider";
import { NoticeProvider } from "@/components/ui/Notice";
import { DevDebug } from "@/components/dev/DevDebug";
import { BottomNav } from "@/components/layout/BottomNav";
import { Footer } from "@/components/layout/Footer";
import { themeScript } from "@/lib/theme";
import { Header } from "@/components/layout/Header";
import { SITE } from "@/lib/site";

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

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: SITE.title, template: `%s · ${SITE.name}` },
  description: SITE.description,
  applicationName: SITE.name,
  category: "food",
  alternates: { canonical: "./" },
  openGraph: {
    siteName: SITE.name,
    title: SITE.title,
    description: SITE.description,
    locale: SITE.ogLocale,
    alternateLocale: [...SITE.ogAlternateLocales],
    type: "website",
    url: "./",
  },
  twitter: { card: "summary_large_image", title: SITE.title, description: SITE.description },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } },
  formatDetection: { telephone: false, email: false, address: false },
  verification: SITE.googleVerification ? { google: SITE.googleVerification } : undefined,
};

export const viewport: Viewport = {
  themeColor: "#FAF1E0", // el modo oscuro lo actualiza al cambiar (ver lib/theme.ts)
  width: "device-width",
  initialScale: 1,
};

/** Marca el documento como "con JS" antes del primer pintado: los revelados solo ocultan si hay JS. */
const jsFlag = `document.documentElement.classList.add("js")`;
const headScript = `${jsFlag};${themeScript}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang={SITE.lang} data-scroll-behavior="smooth" className={`${montserrat.variable} ${pacifico.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: headScript }} />
      </head>
      <body data-env={process.env.NODE_ENV === "production" ? "prod" : "dev"}>
        <a href="#contenido" className="skip-link">
          Saltar al contenido
        </a>
        {/* Centinela para saber si la página ha hecho scroll (la cabecera lo observa) */}
        <div id="top-sentinel" aria-hidden="true" className="pointer-events-none absolute left-0 top-0 h-10 w-px" />
        <ConsentProvider>
        <NoticeProvider>
        <SessionProvider>
          <AuthModalProvider>
            <Header />
            {children}
            <Footer />
            <BottomNav />
            {/* PLACEHOLDER-PROD: depuración, solo en desarrollo */}
            {process.env.NODE_ENV !== "production" ? <DevDebug /> : null}
          </AuthModalProvider>
        </SessionProvider>
        </NoticeProvider>
        </ConsentProvider>
      </body>
    </html>
  );
}

import { INSTAGRAM } from "./content";

/**
 * Datos del sitio para SEO (metadatos, datos estructurados, sitemap).
 * PLACEHOLDER-PROD: el dominio real, el nombre legal, el correo de contacto y las redes se confirman con la clienta
 * (ver docs/seo.md). El dominio se fija con NEXT_PUBLIC_SITE_URL; sin ella, en producción sale un dominio de ejemplo
 * (.example está reservado y nunca resuelve) para que nadie publique por error URLs falsas como si fueran reales.
 */
/** En Vercel, si no se fijó NEXT_PUBLIC_SITE_URL, se usa el dominio del propio despliegue (el de producción, o el de la vista previa). */
const vercelHost = process.env.VERCEL_ENV === "production" ? (process.env.VERCEL_PROJECT_PRODUCTION_URL ?? process.env.VERCEL_URL) : process.env.VERCEL_URL;
const url =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (vercelHost ? `https://${vercelHost}` : process.env.NODE_ENV === "production" ? "https://ydepostre.example" : "http://localhost:3000");

export const SITE = {
  name: "¿Y de Postre?",
  /** Sin barra final. */
  url: url.replace(/\/$/, ""),
  title: "¿Y de Postre? — Repostería artesanal y recetarios en PDF",
  description:
    "Repostería artesanal en Barquisimeto y recetarios en PDF para toda Latinoamérica y España: quesillos, cheesecakes, pan de jamón. Paso a paso, a la primera.",
  /** Idioma y audiencia: español (Venezuela, Latinoamérica y España). */
  lang: "es",
  ogLocale: "es_ES",
  ogAlternateLocales: ["es_LA", "es_VE"],
  /** Negocio físico: pastelería en Barquisimeto (la calle y el teléfono se añaden cuando la clienta los dé). */
  place: { city: "Barquisimeto", region: "Lara", countryCode: "VE" },
  /** Países a los que se vende en línea (recetarios en PDF). */
  areaServed: ["VE", "ES"],
  sameAs: [INSTAGRAM.url],
  /** Código de verificación de Google Search Console (si se usa la etiqueta meta). */
  googleVerification: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
} as const;

/** URL absoluta a partir de una ruta del sitio. */
export const absoluteUrl = (path = "/") => `${SITE.url}${path.startsWith("/") ? path : `/${path}`}`;

/**
 * Contacto por WhatsApp (pedidos de postres y consultas de pago o compra).
 * Número de la cuenta de WhatsApp Business de la clienta, tomado de su enlace público de Instagram
 * (wa.me/584125515858). Formato internacional, solo dígitos. NEXT_PUBLIC_WHATSAPP_NUMBER lo sustituye si cambia.
 */
const DEFAULT_WHATSAPP = "584125515858";
const waNumber = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? DEFAULT_WHATSAPP).replace(/\D/g, "");

/** "584125515858" → "+58 412 5515858" (país, operadora, resto). */
const formatPhone = (digits: string) => digits.replace(/^(\d{2})(\d{3})(\d+)$/, "+$1 $2 $3");

export const WHATSAPP = {
  number: waNumber || null,
  /** Número para mostrar en pantalla. */
  display: waNumber ? formatPhone(waNumber) : null,
  orderMessage: "Hola, vengo de la web de ¿Y de Postre? y quiero hacer un pedido de postres.",
  helpMessage: "Hola, tengo una consulta sobre un pago o una compra en ¿Y de Postre?",
} as const;

/** Si no hubiera número, abre WhatsApp sin destinatario (la persona elige) en vez de escribir a uno ajeno. */
export const whatsappUrl = (message: string = WHATSAPP.orderMessage) =>
  `https://wa.me/${WHATSAPP.number ?? ""}?text=${encodeURIComponent(message)}`;

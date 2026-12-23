/**
 * Contenido MOCK de la landing (sin backend).
 * Todo lo marcado PLACEHOLDER-PROD debe sustituirse por datos reales antes de producción.
 * Lista completa: docs/placeholders-produccion.md
 */
import type { StaticImageData } from "next/image";

import assets from "./recetarios.generated.json";

import tortaCumple from "@/assets/img/galeria/torta-cumple.webp";
import tartaFresa from "@/assets/img/galeria/tarta-fresa.webp";
import roscaCrema from "@/assets/img/galeria/rosca-crema.webp";
import tiramisu from "@/assets/img/galeria/tiramisu.webp";
import brownies from "@/assets/img/galeria/brownies.webp";
import cheesecake from "@/assets/img/galeria/cheesecake-pistacho.webp";
import galletas from "@/assets/img/galeria/galletas.webp";
import profiteroles from "@/assets/img/galeria/profiteroles.webp";
import roscaFresa from "@/assets/img/galeria/rosca-fresa.webp";
import ninaGalletas from "@/assets/img/chef/nina-galletas.webp";
import chefTitulo from "@/assets/img/chef/chef-titulo.webp";
import batidora from "@/assets/img/chef/batidora.webp";
import bolsaMarca from "@/assets/img/chef/bolsa-marca.webp";
import decorando from "@/assets/img/chef/decorando.webp";
import cajas from "@/assets/img/chef/cajas.webp";

/** Instagram de la pastelera. */
/** Menú de postres de la clienta (sitio externo, solo para ver: los pedidos NO se hacen ahí, van por WhatsApp). */
export const POSTRES_MENU = { url: "https://ydepostrebqto.ola.click/products/?type=read", label: "Ver el menú de postres" } as const;
export const INSTAGRAM = { url: "https://www.instagram.com/ydepostre.bqto/", handle: "@ydepostre.bqto" } as const;

/** Secciones de la navegación (id = ancla en la página). */
export const NAV = [
  { id: "recetarios", label: "Recetarios" },
  { id: "como", label: "Cómo funciona" },
  { id: "resenas", label: "Reseñas" },
  { id: "historia", label: "Sobre mí" },
  { id: "news", label: "Novedades" },
] as const;

/**
 * Navegación con sesión iniciada (la de la landing, NAV, usa anclas y solo se ve sin sesión).
 * `top`: aparece en la cabecera de escritorio. `short`: etiqueta de la barra inferior móvil.
 */
export const ACCOUNT_NAV = [
  { href: "/", label: "Inicio", short: "Inicio", icon: "home", top: false },
  { href: "/recetarios", label: "Catálogo", short: "Catálogo", icon: "book", top: true },
  { href: "/mis-recetarios", label: "Mis recetarios", short: "Mis recetarios", icon: "file", top: true },
  { href: "/mi-cuenta", label: "Mi cuenta", short: "Cuenta", icon: "user", top: false },
] as const;

/** Secciones de "Mi cuenta" (barra lateral en escritorio, pestañas en móvil). Una sola fuente para el menú y las páginas. */
export const ACCOUNT_SECTIONS = [
  { href: "/mi-cuenta", label: "Mi perfil", icon: "user" },
  { href: "/mi-cuenta/compras", label: "Compras y pagos", icon: "card" },
  { href: "/mi-cuenta/comunicaciones", label: "Comunicaciones", icon: "mail" },
  { href: "/mi-cuenta/seguridad", label: "Seguridad", icon: "lock" },
] as const;

/** Acceso al panel de administración: se añade a la navegación con sesión solo para el personal (admin y superadmin). */
export const ADMIN_NAV_ITEM = { href: "/admin", label: "Administración", short: "Admin", icon: "shield", top: true } as const;

/** Acciones destructivas de la cuenta: van aparte, al final del menú y en rojo. */
export const ACCOUNT_DANGER = { href: "/mi-cuenta/zona-de-peligro", label: "Zona de peligro", icon: "alert" } as const;

/** Secciones del panel de administración. */
export const ADMIN_SECTIONS = [
  { href: "/admin", label: "Resumen", icon: "shield" },
  { href: "/admin/solicitudes-eliminacion", label: "Solicitudes de eliminación", icon: "alert" },
] as const;

/** PLACEHOLDER-PROD: cifras inventadas, confirmar con la clienta. */
export const STATS = [
  { value: "+50", label: "recetas probadas" },
  { value: "4,9★", label: "valoración media" },
  { value: "+300", label: "clientas reposteras" },
  { value: "15 años", label: "de tradición" },
] as const;

/** Página del PDF en la vista previa: las de muestra son nítidas; el resto, miniaturas ya desenfocadas (ver scripts/recetarios-assets.py). */
export type PreviewPage = { src: string; width: number; height: number; locked: boolean };

export type Recetario = {
  slug: string;
  title: string;
  premium: boolean;
  rating: number;
  blurb: string;
  /** Línea corta para las tarjetas (cada recetario cuenta lo suyo: sabores, tamaños, variantes…). */
  summary: string;
  /** Cifras destacadas de la vista previa. */
  highlights: { value: string; label: string }[];
  /** Qué hay dentro, en grupos (sabores, tamaños, versiones…). */
  inside: { label: string; items: string[] }[];
  /** Qué incluye el PDF. */
  includes: string[];
  /** Postres cuyas reseñas se muestran en la vista previa (coinciden con `Resena.dessert`). */
  reviewed: string[];
  usd: number;
  oldUsd?: number;
  /** Ilustración del postre (sello redondo del hero y miniatura de reseñas). */
  illustration: StaticImageData;
  /** Portada del PDF (es la imagen del recetario en tarjetas y cabecera). */
  cover: StaticImageData;
  pages: PreviewPage[];
  /** Peso del PDF original, en MB. */
  pdfMB: number;
};

type Generated = { cover: StaticImageData; hero: StaticImageData; pages: PreviewPage[]; pdfMB: number };
const gen = assets as unknown as Record<string, Generated>;
/** Portada y páginas de cada recetario, generadas desde sus PDF (los PDF nunca se publican): `npm run recetarios`. */
const art = (slug: string) => ({ illustration: gen[slug].hero, cover: gen[slug].cover, pages: gen[slug].pages, pdfMB: gen[slug].pdfMB });

/**
 * Recetarios reales (contenido de los PDF de la clienta).
 * PLACEHOLDER-PROD: precios, valoración y `premium` por decidir (TBD); la clienta los edita desde el admin.
 */
export const RECETARIOS: Recetario[] = [
  {
    slug: "quesillos",
    title: "Quesillos",
    premium: false, // TBD
    rating: 4.9, // PLACEHOLDER-PROD
    usd: 9.9, // PLACEHOLDER-PROD
    blurb: "El quesillo cremoso con su caramelo, paso a paso y en dos tamaños de molde.",
    summary: "1 receta · 2 tamaños",
    highlights: [
      { value: "1", label: "receta" },
      { value: "2", label: "tamaños" },
      { value: "4", label: "páginas" },
    ],
    inside: [
      { label: "Tamaños", items: ["Molde de 16 cm", "Molde de 22 cm"] },
      { label: "Paso a paso", items: ["Caramelo", "Mezcla de quesillo", "Horneado", "Desmoldado"] },
    ],
    includes: ["Ingredientes con cantidades para cada tamaño", "Paso a paso con ilustraciones", "Carta de la pastelera"],
    reviewed: ["Quesillo"],
    ...art("quesillos"),
  },
  {
    slug: "pan-de-jamon",
    title: "Pan de jamón",
    premium: false, // TBD
    rating: 4.8, // PLACEHOLDER-PROD
    usd: 14.9, // PLACEHOLDER-PROD
    blurb: "La masa de pan de jamón que su pastelera usa desde hace más de 4 años, a mano o a máquina.",
    summary: "1 masa base · 3 variantes",
    highlights: [
      { value: "1", label: "masa base" },
      { value: "3", label: "variantes" },
      { value: "13", label: "páginas" },
    ],
    inside: [
      { label: "Versiones", items: ["Pan de jamón", "Rolls de pan de jamón", "Mini pan de jamón", "Mix navideño (opcional)"] },
      { label: "Proceso", items: ["Masa y relleno", "Amasado a mano y a máquina", "Armado", "Leudado", "Horneado"] },
    ],
    includes: ["Ingredientes con cantidades de cada versión", "Paso a paso con ilustraciones", "Tips y recomendaciones de la pastelera", "Carta de la pastelera"],
    reviewed: ["Pan de jamón"],
    ...art("pan-de-jamon"),
  },
  {
    slug: "cheesecakes",
    title: "Cheesecakes",
    premium: false, // TBD
    rating: 5.0, // PLACEHOLDER-PROD
    usd: 14.9, // PLACEHOLDER-PROD
    blurb: "Cuatro cheesecakes de pastelería, en dos tamaños y con las cantidades listas para multiplicar.",
    summary: "4 sabores · 2 tamaños",
    highlights: [
      { value: "4", label: "sabores" },
      { value: "2", label: "tamaños" },
      { value: "14", label: "páginas" },
    ],
    inside: [
      { label: "Sabores", items: ["Fresas", "Pistacho", "Oreo", "Brownie"] },
      { label: "Tamaños", items: ["Molde de 16 cm", "Molde de 24 cm"] },
      { label: "Y además", items: ["Cómo decorar cada cheesecake"] },
    ],
    includes: [
      "Tabla de cantidades de x1 a x5 para multiplicar la receta",
      "Paso a paso con ilustraciones",
      "Tips y recomendaciones de la pastelera",
      "Carta de la pastelera",
    ],
    reviewed: ["Cheesecake de pistacho"],
    ...art("cheesecakes"),
  },
];

/** Métodos de pago: tarjeta/PayPal automáticos; Pago Móvil/Zelle con comprobante; USDT automático. */
export const PAYMENT_METHODS = ["Tarjeta", "PayPal", "Pago Móvil", "Zelle", "USDT"] as const;

export const GALERIA = [
  { src: tortaCumple, alt: "Torta de cumpleaños con caramelo y letrero dorado", label: "Torta de cumpleaños" },
  { src: tartaFresa, alt: "Tarta con relleno oscuro, fresas y merengue", label: "Tarta de fresa" },
  { src: roscaCrema, alt: "Rosca con crema y frutos secos, sobre fondo rosa", label: "Rosca de crema" },
  { src: tiramisu, alt: "Tiramisú en vaso con una cuchara", label: "Tiramisú" },
  { src: brownies, alt: "Pila de brownies sobre un plato blanco", label: "Brownies" },
  { src: cheesecake, alt: "Cheesecake de pistacho decorado con merengue", label: "Cheesecake de pistacho" },
  { src: galletas, alt: "Galletas con chispas de chocolate apiladas", label: "Galletas" },
  { src: profiteroles, alt: "Profiteroles variados con chocolate y crema", label: "Profiteroles" },
  { src: roscaFresa, alt: "Rosca con crema, fresa y lima", label: "Rosca con fresa" },
] as const;

export const STEPS = [
  {
    n: "01",
    title: "Elige tu recetario",
    text: "Mira las recetas y las reseñas de cada postre en la vista previa.",
  },
  {
    n: "02",
    title: "Paga como prefieras",
    text: "Tarjeta o PayPal al instante. Con Pago Móvil, Zelle o USDT lo activo en cuanto confirmo tu pago.",
  },
  {
    n: "03",
    title: "Descarga y hornea",
    text: "PDF tuyo para siempre, en el móvil o impreso. ¡A la cocina!",
  },
] as const;

export type Resena = {
  text: string;
  who: string;
  dessert: string;
  date: string;
  image: StaticImageData;
  alt: string;
};

/** PLACEHOLDER-PROD: reseñas de ejemplo; las reales las gestiona la clienta desde el panel admin. */
export const RESENAS: Resena[] = [
  {
    text: "El quesillo quedó cremoso y sin burbujas. El caramelo salió a la primera.",
    who: "María G.",
    dessert: "Quesillo",
    date: "12 mar 2026",
    image: gen.quesillos.hero,
    alt: "Quesillo",
  },
  {
    text: "El cheesecake de pistacho se acabó en minutos. Punto perfecto de dulzor.",
    who: "Andrés P.",
    dessert: "Cheesecake de pistacho",
    date: "3 feb 2026",
    image: cheesecake,
    alt: "Cheesecake de pistacho",
  },
  {
    text: "El pan de jamón quedó tierno al día siguiente. Se nota que es receta de casa.",
    who: "Lucía R.",
    dessert: "Pan de jamón",
    date: "20 ene 2026",
    image: gen["pan-de-jamon"].hero,
    alt: "Pan de jamón",
  },
];

/** Carrusel "Sobre mí": mezcla etapas (la bolsa de marca abre; la de niña va en quinto lugar). */
export const CHEF_SLIDES = [
  { src: bolsaMarca, alt: "La pastelera sosteniendo una bolsa de ¿Y de Postre?", position: "50% 30%" },
  { src: chefTitulo, alt: "La pastelera con uniforme de chef, medalla y sus diplomas", position: "50% 30%" },
  { src: batidora, alt: "La pastelera en su cocina, junto a la batidora", position: "50% 35%" },
  { src: decorando, alt: "La pastelera decorando una tarta", position: "50% 40%" },
  { src: ninaGalletas, alt: "La pastelera de niña, sonriendo con una bandeja de galletas recién horneadas", position: "50% 30%" },
  { src: cajas, alt: "La pastelera con las cajas de sus postres", position: "50% 30%" },
] as const;

export const FOOTER_COLS = [
  {
    title: "Tienda",
    links: [
      { href: "/#recetarios", label: "Recetarios" },
      { href: "/#como", label: "Cómo funciona" },
    ],
  },
  {
    title: "La marca",
    links: [
      { href: "/#resenas", label: "Reseñas" },
      { href: "/#historia", label: "Sobre mí" },
      { href: "/#news", label: "Novedades" },
    ],
  },
  {
    title: "Mi cuenta",
    links: [
      { auth: "login", label: "Entrar" },
      { auth: "register", label: "Crear cuenta" },
      { href: "/mis-recetarios", label: "Mis recetarios" },
    ],
  },
] as const;

/** Estado de un recetario del usuario: el PDF y su compra en un solo sitio. */
export type OwnedStatus =
  | { kind: "ready"; via: string }
  | { kind: "verifying"; via: string };

/** PLACEHOLDER-PROD / PENDIENTE DE BACK: bibliotecas de ejemplo por CORREO de las cuentas de prueba (seeds de /db). El back real las leerá de pedidos/accesos. */
export const MY_RECETARIOS: Record<string, { slug: string; date: string; status: OwnedStatus }[]> = {
  "test@test.com": [
    { slug: "cheesecakes", date: "12 nov 2026", status: { kind: "ready", via: "Tarjeta" } },
    { slug: "quesillos", date: "21 dic 2026", status: { kind: "verifying", via: "Pago Móvil" } },
    { slug: "pan-de-jamon", date: "2 dic 2026", status: { kind: "ready", via: "Activado por la tienda" } },
  ],
};

/**
 * Contenido MOCK de la landing (sin backend).
 * Todo lo marcado PLACEHOLDER-PROD debe sustituirse por datos reales antes de producción.
 * Lista completa: docs/placeholders-produccion.md
 */
import type { StaticImageData } from "next/image";

import hero from "@/assets/img/hero/pina-invertida.webp";
import clasicos from "@/assets/img/recetarios/clasicos-tres-leches.webp";
import roscas from "@/assets/img/recetarios/roscas-horneados.webp";
import pieLimon from "@/assets/img/recetarios/pie-limon-tartas.webp";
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
  { href: "/mi-perfil", label: "Mi perfil", short: "Perfil", icon: "user", top: false },
] as const;

export const heroImage = { src: hero, alt: "Bizcocho de piña invertido con una cereza, sobre fondo azul" };

/** PLACEHOLDER-PROD: cifras inventadas, confirmar con la clienta. */
export const STATS = [
  { value: "+50", label: "recetas probadas" },
  { value: "4,9★", label: "valoración media" },
  { value: "+300", label: "clientas reposteras" },
  { value: "15 años", label: "de tradición" },
] as const;

export type Recetario = {
  slug: string;
  title: string;
  premium: boolean;
  rating: number;
  recipes: number;
  blurb: string;
  usd: number;
  oldUsd?: number;
  image: StaticImageData;
  alt: string;
  position?: string;
};

/** PLACEHOLDER-PROD: catálogo de ejemplo (títulos, precios y nº de recetas inventados). */
export const RECETARIOS: Recetario[] = [
  {
    slug: "clasicos-de-la-abuela",
    title: "Clásicos de la abuela",
    premium: true,
    rating: 4.9,
    recipes: 18,
    blurb: "Tres leches, quesillo y marquesa. Los de toda la vida, al detalle.",
    usd: 19.9,
    oldUsd: 24.9,
    image: clasicos,
    alt: "Porción de tres leches con una cuchara, sobre un plato con borde dorado",
    position: "50% 45%",
  },
  {
    slug: "roscas-y-horneados",
    title: "Roscas y horneados",
    premium: false,
    rating: 4.8,
    recipes: 12,
    blurb: "Roscas tiernas, bizcochos y panes dulces que aguantan esponjosos.",
    usd: 12.9,
    image: roscas,
    alt: "Rosca decorada con crema y perlas doradas",
    position: "50% 40%",
  },
  {
    slug: "pie-de-limon-y-tartas",
    title: "Pie de limón y tartas",
    premium: true,
    rating: 5.0,
    recipes: 15,
    blurb: "El pie de limón estrella y tartas de temporada con sus merengues.",
    usd: 22,
    image: pieLimon,
    alt: "Porción de pie de limón con merengue, junto a limas",
    position: "50% 45%",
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
    text: "El tres leches más esponjoso que he probado. Repetimos en cada cumpleaños.",
    who: "María G.",
    dessert: "Tres leches",
    date: "12 mar 2026",
    image: clasicos,
    alt: "Tres leches",
  },
  {
    text: "El pie de limón se acabó en minutos. Punto perfecto entre ácido y dulce.",
    who: "Andrés P.",
    dessert: "Pie de limón",
    date: "3 feb 2026",
    image: pieLimon,
    alt: "Pie de limón",
  },
  {
    text: "La rosca quedó tierna al día siguiente. Se nota que es receta de casa.",
    who: "Lucía R.",
    dessert: "Rosca",
    date: "20 ene 2026",
    image: roscas,
    alt: "Rosca",
  },
];

/** Carrusel "Sobre mí": cuenta la historia (de niña → titulada → hoy). */
export const CHEF_SLIDES = [
  { src: ninaGalletas, alt: "La pastelera de niña, sonriendo con una bandeja de galletas recién horneadas", position: "50% 30%" },
  { src: chefTitulo, alt: "La pastelera con uniforme de chef, medalla y sus diplomas", position: "50% 30%" },
  { src: batidora, alt: "La pastelera en su cocina, junto a la batidora", position: "50% 35%" },
  { src: decorando, alt: "La pastelera decorando una tarta", position: "50% 40%" },
  { src: bolsaMarca, alt: "La pastelera sosteniendo una bolsa de ¿Y de Postre?", position: "50% 30%" },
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

/** PLACEHOLDER-PROD / PENDIENTE DE BACK: bibliotecas de ejemplo por id de usuario de prueba (ver lib/fake-auth.ts). */
export const MY_RECETARIOS: Record<string, { slug: string; date: string; status: OwnedStatus }[]> = {
  "demo-1": [
    { slug: "clasicos-de-la-abuela", date: "12 nov 2026", status: { kind: "ready", via: "Tarjeta" } },
    { slug: "roscas-y-horneados", date: "21 dic 2026", status: { kind: "verifying", via: "Pago Móvil" } },
    { slug: "pie-de-limon-y-tartas", date: "2 dic 2026", status: { kind: "ready", via: "Activado por la tienda" } },
  ],
  "demo-2": [],
};

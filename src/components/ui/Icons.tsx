import type { SVGProps } from "react";

type P = SVGProps<SVGSVGElement>;

const line = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 6,
  strokeLinejoin: "round",
  strokeLinecap: "round",
} as const;

/** Iconos de trazo grueso y redondeado (estilo del menú de la marca). */
export function WhiskIcon(p: P) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" {...line} {...p}>
      <path d="M50 14 L50 40" />
      <path d="M50 40 Q34 56 40 84 M50 40 Q66 56 60 84 M50 40 Q50 60 50 84" />
      <path d="M40 84 Q50 92 60 84" />
    </svg>
  );
}
export function HeartIcon(p: P) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" {...line} {...p}>
      <path d="M50 82 C18 60 22 30 42 30 C50 30 50 40 50 40 C50 40 50 30 58 30 C78 30 82 60 50 82 Z" />
    </svg>
  );
}
export function RoscaIcon(p: P) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" {...line} {...p}>
      <ellipse cx="50" cy="58" rx="34" ry="22" />
      <ellipse cx="50" cy="58" rx="11" ry="7" />
      <path d="M28 44 q8 -10 22 -10 q14 0 22 10" />
    </svg>
  );
}
export function CakeIcon(p: P) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" {...line} {...p}>
      <path d="M20 80 L20 52 Q20 44 50 44 Q80 44 80 52 L80 80 Z" />
      <path d="M20 60 Q35 70 50 60 Q65 70 80 60" />
      <path d="M50 44 L50 30 M50 28 q-6 -8 0 -12 q6 4 0 12" />
    </svg>
  );
}
export function DownloadIcon(p: P) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" {...line} {...p}>
      <path d="M50 18 L50 62 M32 46 L50 64 L68 46" />
      <path d="M24 76 L76 76" />
    </svg>
  );
}

/* --- Iconos de interfaz (trazo fino, 24 px) --- */
const ui = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2.2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

export function SunIcon(p: P) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...ui} {...p}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4" />
    </svg>
  );
}
export function MoonIcon(p: P) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...ui} {...p}>
      <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" />
    </svg>
  );
}
export function MenuIcon(p: P) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...ui} {...p}>
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  );
}
export function CloseIcon(p: P) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...ui} {...p}>
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  );
}
export function ChevronIcon(p: P) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...ui} {...p}>
      <path d="M9 5l7 7-7 7" />
    </svg>
  );
}
export function PauseIcon(p: P) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...ui} {...p}>
      <path d="M8 5v14M16 5v14" />
    </svg>
  );
}
export function PlayIcon(p: P) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor" {...p}>
      <path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z" />
    </svg>
  );
}
export function CheckIcon(p: P) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...ui} {...p}>
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  );
}
export function LockIcon(p: P) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...ui} {...p}>
      <rect x="5" y="11" width="14" height="9" rx="2.5" />
      <path d="M8.5 11V8a3.5 3.5 0 017 0v3" />
    </svg>
  );
}
export function InstagramIcon(p: P) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...ui} {...p}>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.6" fill="currentColor" />
    </svg>
  );
}
export function WhatsAppIcon(p: P) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...ui} {...p}>
      <path d="M4 20l1.3-4.3A8.2 8.2 0 1 1 8.5 19z" />
      <path d="M9.2 8.6c.2 2.4 2.9 5.2 5.5 5.6l1.2-1.2-1.9-1-.8.7c-.9-.4-1.8-1.3-2.2-2.2l.7-.8-1-1.9z" />
    </svg>
  );
}
export function CookieIcon(p: P) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...ui} {...p}>
      <path d="M20.5 12.5A8.5 8.5 0 1 1 11.5 3.5 3.5 3.5 0 0 0 15 7a3 3 0 0 0 3.5 3 2.5 2.5 0 0 0 2 2.5z" />
      <circle cx="9" cy="10" r="0.9" fill="currentColor" />
      <circle cx="13" cy="15" r="0.9" fill="currentColor" />
      <circle cx="8.5" cy="15" r="0.9" fill="currentColor" />
    </svg>
  );
}
export function HomeIcon(p: P) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...ui} {...p}>
      <path d="M4 11l8-7 8 7v9a1 1 0 0 1-1 1h-4v-6h-6v6H5a1 1 0 0 1-1-1z" />
    </svg>
  );
}
export function BookIcon(p: P) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...ui} {...p}>
      <path d="M5 4h9a4 4 0 0 1 4 4v12H9a4 4 0 0 1-4-4z" />
      <path d="M5 16a4 4 0 0 1 4-4h9" />
    </svg>
  );
}
export function FileIcon(p: P) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...ui} {...p}>
      <path d="M7 3h7l4 4v14H7z" />
      <path d="M14 3v4h4M10 13h5M10 17h5" />
    </svg>
  );
}
export function UserIcon(p: P) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...ui} {...p}>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21a8 8 0 0 1 16 0" />
    </svg>
  );
}
export function MailIcon(p: P) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...ui} {...p}>
      <rect x="3" y="5" width="18" height="14" rx="3" />
      <path d="m4 8 8 6 8-6" />
    </svg>
  );
}
export function CardIcon(p: P) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...ui} {...p}>
      <rect x="3" y="5" width="18" height="14" rx="3" />
      <path d="M3 10h18M7 15h4" />
    </svg>
  );
}
export function AlertIcon(p: P) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...ui} {...p}>
      <path d="M12 3 2.5 20h19z" />
      <path d="M12 10v4.5M12 17.5v.01" />
    </svg>
  );
}
export function ShieldIcon(p: P) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...ui} {...p}>
      <path d="M12 3 4.5 6v5.5c0 4.5 3 8 7.5 9.5 4.5-1.500 7.500-5 7.500-9.500V6z" />
      <path d="m9 12 2.200 2.200L15.500 10" />
    </svg>
  );
}

export function BellIcon(p: P) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...ui} {...p}>
      <path d="M6 16.5V11a6 6 0 0 1 12 0v5.500l1.500 2h-15z" />
      <path d="M10 21h4" />
    </svg>
  );
}
export function GridIcon(p: P) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...ui} {...p}>
      <rect x="3.500" y="3.500" width="7" height="7" rx="2" />
      <rect x="13.500" y="3.500" width="7" height="7" rx="2" />
      <rect x="3.500" y="13.500" width="7" height="7" rx="2" />
      <rect x="13.500" y="13.500" width="7" height="7" rx="2" />
    </svg>
  );
}

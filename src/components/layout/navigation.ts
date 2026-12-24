import type { ComponentType, SVGProps } from "react";

import { AlertIcon, BellIcon, BookIcon, CardIcon, FileIcon, GridIcon, HomeIcon, LockIcon, MailIcon, ShieldIcon, SunIcon, UserIcon } from "@/components/ui/Icons";

type IconComponent = ComponentType<SVGProps<SVGSVGElement>>;

/** Icono por clave (los datos de `lib/content.ts` no importan componentes). */
export const NAV_ICONS: Record<string, IconComponent> = {
  home: HomeIcon,
  book: BookIcon,
  file: FileIcon,
  user: UserIcon,
  card: CardIcon,
  mail: MailIcon,
  lock: LockIcon,
  alert: AlertIcon,
  shield: ShieldIcon,
  sun: SunIcon,
  bell: BellIcon,
  grid: GridIcon,
};

/** ¿La ruta actual pertenece a este enlace? Inicio solo coincide exacto. */
export function isActive(pathname: string, href: string): boolean {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

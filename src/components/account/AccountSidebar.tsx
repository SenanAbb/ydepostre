"use client";

import Link from "next/link";

import { FileIcon } from "@/components/ui/Icons";
import { cn } from "@/lib/cn";
import { ACCOUNT_DANGER, ACCOUNT_SECTIONS } from "@/lib/content";

import { SectionSidebar, sidebarItem } from "./SectionSidebar";

const link = cn(sidebarItem, "text-cobalt [@media(hover:hover)]:hover:bg-cobalt/8");

/** Menú de "Mi cuenta": las secciones de la cuenta y Mis recetarios. */
export function AccountSidebar() {
  return (
    <SectionSidebar
      label="Secciones de mi cuenta"
      sections={ACCOUNT_SECTIONS}
      danger={ACCOUNT_DANGER}
      extra={
        <Link href="/mis-recetarios" className={link}>
          <FileIcon className="size-5 shrink-0" />
          Mis recetarios
        </Link>
      }
    />
  );
}

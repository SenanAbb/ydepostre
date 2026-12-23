"use client";

import { SectionSidebar } from "@/components/account/SectionSidebar";
import { ADMIN_SECTIONS } from "@/lib/content";

import { usePendingDeletions } from "./usePendingDeletions";

/** Menú del panel: la sección de solicitudes de eliminación lleva el número de pendientes. */
export function AdminSidebar() {
  const pending = usePendingDeletions();
  return <SectionSidebar label="Secciones de administración" sections={ADMIN_SECTIONS} badges={{ "/admin/solicitudes-eliminacion": pending ?? 0 }} />;
}

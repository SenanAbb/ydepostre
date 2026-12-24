import type { Metadata } from "next";

import { NotificationsCenter } from "@/components/admin/NotificationsCenter";

export const metadata: Metadata = { title: "Notificaciones" };

export default function NotificacionesPage() {
  return <NotificationsCenter />;
}

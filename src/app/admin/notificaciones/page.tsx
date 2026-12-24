import { redirect } from "next/navigation";

/** El centro de notificaciones es ahora uno solo (Mi cuenta → Notificaciones); esta ruta lleva a su pestaña «Equipo». */
export default function NotificacionesPage() {
  redirect("/mi-cuenta/notificaciones?tab=equipo");
}

"use client";

import { Button } from "@/components/ui/Button";

import { useSession } from "./SessionProvider";

/**
 * Resumen del perfil. PENDIENTE DE DISEÑO + BACK: editar nombre/correo, cambiar contraseña,
 * preferencias de newsletter y borrar cuenta (derecho de supresión, RGPD).
 */
export function ProfileCard() {
  const { user, signOut } = useSession();
  if (!user) return null;

  return (
    <div className="card mx-auto flex max-w-[34rem] flex-col items-center px-6 py-10 text-center sm:px-10">
      <span aria-hidden="true" className="grid size-20 place-items-center rounded-full bg-cobalt text-3xl font-bold text-crema-50">
        {user.name.charAt(0).toUpperCase()}
      </span>
      <h2 className="mt-4 text-h3">{user.name}</h2>
      <p className="mt-2 text-ink-soft">Pronto podrás cambiar tus datos y tu contraseña desde aquí.</p>
      <Button variant="ghost" size="lg" className="mt-6" onClick={signOut}>
        Cerrar sesión
      </Button>
    </div>
  );
}

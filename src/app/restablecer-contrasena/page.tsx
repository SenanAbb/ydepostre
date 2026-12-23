import { FormSkeleton } from "@/components/ui/Skeleton";
import type { Metadata } from "next";
import { Suspense } from "react";

import { ResetPassword } from "@/components/auth/ResetPassword";
import { PageShell } from "@/components/ui/PageShell";

/** Página de servicio (llega desde el correo): sin valor para buscadores y sin enviar la URL con el token como Referer. */
export const metadata: Metadata = {
  title: "Crear contraseña nueva",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

async function Reset({ searchParams }: { searchParams: SearchParams }) {
  const { token } = await searchParams;
  return <ResetPassword token={typeof token === "string" ? token : null} />;
}

export default function RestablecerContrasenaPage(props: { searchParams: SearchParams }) {
  return (
    <PageShell eyebrow="Mi cuenta" title={<>Contraseña <span className="script">nueva</span></>}>
      <Suspense fallback={<FormSkeleton fields={2} />}>
        <Reset searchParams={props.searchParams} />
      </Suspense>
    </PageShell>
  );
}

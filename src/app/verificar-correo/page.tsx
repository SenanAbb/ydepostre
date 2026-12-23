import type { Metadata } from "next";
import { Suspense } from "react";

import { VerifyEmail } from "@/components/auth/VerifyEmail";
import { PageShell } from "@/components/ui/PageShell";

/** Página de servicio (llega desde el correo): sin valor para buscadores. */
export const metadata: Metadata = { title: "Confirmar correo", robots: { index: false, follow: false } };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

async function Confirm({ searchParams }: { searchParams: SearchParams }) {
  const { token } = await searchParams;
  return <VerifyEmail token={typeof token === "string" ? token : null} />;
}

export default function VerificarCorreoPage(props: { searchParams: SearchParams }) {
  return (
    <PageShell eyebrow="Mi cuenta" title={<>Confirmar <span className="script">correo</span></>}>
      <Suspense fallback={<div aria-hidden="true" className="min-h-40" />}>
        <Confirm searchParams={props.searchParams} />
      </Suspense>
    </PageShell>
  );
}

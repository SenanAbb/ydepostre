import { ButtonLink } from "@/components/ui/Button";
import { PageShell } from "@/components/ui/PageShell";

/**
 * Página legal provisional (PLACEHOLDER-PROD): el texto real lo redacta la clienta con su asesor y necesita datos
 * del titular (nombre o razón social, NIF/RIF, domicilio, contacto). Hasta entonces va con noindex.
 */
export function LegalStub({ title }: { title: string }) {
  return (
    <PageShell eyebrow="Información legal" title={title} lead="Estamos terminando de redactar este documento. Estará aquí muy pronto.">
      <ButtonLink href="/" variant="primary">
        Volver al inicio
      </ButtonLink>
    </PageShell>
  );
}

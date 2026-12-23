type Props = { data: Record<string, unknown> | Record<string, unknown>[] };

/** Datos estructurados (schema.org) en JSON-LD. Se escapa `<` para que el contenido nunca cierre la etiqueta. */
export function JsonLd({ data }: Props) {
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}

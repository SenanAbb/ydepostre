import { SITE } from "@/lib/site";

/** Colores de marca (los correos no pueden usar variables CSS: hex oficiales del manual de identidad). */
const C = { cobalt: "#2E41B5", cobaltDark: "#23348F", magenta: "#CA204D", crema: "#FAF1E0", rosa: "#F1CCD2", ink: "#262A3A" };

const escape = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export type EmailContent = {
  /** Texto de vista previa que muestra el cliente de correo junto al asunto. */
  preheader: string;
  title: string;
  /** Párrafos (texto plano; se escapan). */
  paragraphs: string[];
  cta?: { label: string; url: string };
  /** Letra pequeña bajo el botón. */
  footnote?: string;
};

/**
 * Plantilla común de los correos de la web: tarjeta crema sobre fondo rosa, con la marca arriba y un botón de venta.
 * Maquetación con tablas y estilos en línea (lo único que funciona en todos los clientes de correo).
 */
export function renderEmail(c: EmailContent): { html: string; text: string } {
  const paragraphs = c.paragraphs
    .map((p) => `<p style="margin:0 0 16px;font-size:16px;line-height:1.6;color:${C.ink};">${escape(p)}</p>`)
    .join("");
  const button = c.cta
    ? `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:24px 0 8px;"><tr><td style="border-radius:999px;background:${C.magenta};">
         <a href="${escape(c.cta.url)}" style="display:inline-block;padding:14px 28px;font-size:16px;font-weight:700;color:#ffffff;text-decoration:none;border-radius:999px;">${escape(c.cta.label)}</a>
       </td></tr></table>
       <p style="margin:12px 0 0;font-size:13px;line-height:1.5;color:${C.ink};opacity:.75;">Si el botón no funciona, copia este enlace en tu navegador:<br><a href="${escape(c.cta.url)}" style="color:${C.cobalt};word-break:break-all;">${escape(c.cta.url)}</a></p>`
    : "";
  const footnote = c.footnote
    ? `<p style="margin:20px 0 0;font-size:13px;line-height:1.5;color:${C.ink};opacity:.75;">${escape(c.footnote)}</p>`
    : "";

  const html = `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escape(c.title)}</title></head>
<body style="margin:0;padding:0;background:${C.rosa};">
<span style="display:none;max-height:0;overflow:hidden;opacity:0;">${escape(c.preheader)}</span>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.rosa};padding:24px 12px;"><tr><td align="center">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:${C.crema};border-radius:24px;overflow:hidden;font-family:'Montserrat Alternates','Segoe UI',Helvetica,Arial,sans-serif;">
    <tr><td align="center" style="background:${C.cobalt};padding:22px 24px;">
      <span style="font-family:'Pacifico','Brush Script MT','Segoe Script',cursive;font-size:30px;line-height:1.2;color:${C.crema};">¿Y de Postre?</span>
    </td></tr>
    <tr><td style="padding:32px 28px 28px;">
      <h1 style="margin:0 0 16px;font-size:24px;line-height:1.25;color:${C.cobalt};">${escape(c.title)}</h1>
      ${paragraphs}${button}${footnote}
    </td></tr>
    <tr><td style="padding:16px 28px 24px;border-top:1px solid ${C.rosa};font-size:12px;line-height:1.5;color:${C.ink};opacity:.7;">
      Repostería artesanal desde ${escape(SITE.place.city)} · <a href="${escape(SITE.url)}" style="color:${C.cobalt};">${escape(SITE.url.replace(/^https?:\/\//, ""))}</a>
    </td></tr>
  </table>
</td></tr></table>
</body></html>`;

  const text = [c.title, "", ...c.paragraphs.flatMap((p) => [p, ""]), ...(c.cta ? [`${c.cta.label}: ${c.cta.url}`, ""] : []), ...(c.footnote ? [c.footnote] : [])].join("\n");
  return { html, text };
}

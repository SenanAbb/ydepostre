import * as mupdf from "mupdf";

export type WatermarkInfo = {
  /** Nombre completo de quien descarga. */
  name: string;
  email: string;
  /** Código corto de la descarga (permite rastrear de quién es una copia filtrada). */
  ref: string;
  date: Date;
  /** Isotipo de la marca en PNG con transparencia. */
  logoPng: Buffer;
};

/** Resolución del texto convertido en imagen (píxeles por punto): nítido al ampliar, sin pesar casi nada. */
const TEXT_SCALE = 4;
const INK: [number, number, number] = [0.35, 0.35, 0.35];
const FONT = new Map<string, mupdf.Font>();

/**
 * Convierte una línea de texto en una IMAGEN transparente (con la fuente integrada de mupdf, sin depender de fuentes del
 * sistema). Así la marca visible no es texto: no se puede seleccionar, copiar ni borrar con «editar texto»; solo se
 * puede retocar como píxeles, que es mucho más caro. Devuelve la imagen y su tamaño en puntos del PDF.
 */
function textImage(text: string, size: number): { image: mupdf.Image; w: number; h: number } {
  let font = FONT.get("Helvetica");
  if (!font) FONT.set("Helvetica", (font = new mupdf.Font("Helvetica")));
  let adv = 0;
  for (const ch of text) adv += font.advanceGlyph(font.encodeCharacter(ch.codePointAt(0) ?? 32));
  const w = Math.ceil(adv * size) + 4;
  const h = Math.ceil(size * 1.5);
  const pix = new mupdf.Pixmap(mupdf.ColorSpace.DeviceRGB, [0, 0, w * TEXT_SCALE, h * TEXT_SCALE], true);
  pix.clear(); // todo a cero, alpha incluido: transparente (con un valor, mupdf deja el alpha opaco)
  const dev = new mupdf.DrawDevice(mupdf.Matrix.identity, pix);
  const t = new mupdf.Text();
  t.showString(font, mupdf.Matrix.scale(size * TEXT_SCALE, -size * TEXT_SCALE), text.replace(/[^\u0020-\u00FF]/g, "?"));
  // La línea base queda a ~1/4 de la altura desde abajo, y el eje y del dispositivo crece hacia abajo.
  dev.fillText(t, mupdf.Matrix.translate(2 * TEXT_SCALE, h * TEXT_SCALE * 0.72), mupdf.ColorSpace.DeviceRGB, INK, 1);
  dev.close();
  dev.destroy();
  const png = pix.asPNG(); // pasar por PNG conserva la transparencia (crear la imagen directo del pixmap deja un fondo gris)
  pix.destroy();
  const image = new mupdf.Image(png);
  return { image, w, h };
}

/** Coloca una línea (como imagen, sin fondo) con la opacidad dada; `cx` es su centro y `top` su borde superior. */
function addLine(page: mupdf.PDFPage, text: string, size: number, opacity: number, cx: number, top: number, maxWidth: number) {
  const { image, w, h } = textImage(text, size);
  try {
    const k = Math.min(1, maxWidth / w); // si no cabe, se encoge en vez de cortarse
    const stamp = page.createAnnotation("Stamp");
    stamp.setStampImage(image);
    stamp.setRect([cx - (w * k) / 2, top, cx + (w * k) / 2, top + h * k]);
    stamp.setOpacity(opacity);
    stamp.update();
  } finally {
    image.destroy();
  }
}

/** Código de rastreo como TEXTO casi invisible (se recupera extrayendo el texto), repetido dentro del cuerpo de la página. */
function addHiddenRef(page: mupdf.PDFPage, ref: string, cx: number, top: number) {
  const annot = page.createAnnotation("FreeText");
  annot.setRect([cx - 40, top, cx + 40, top + 8]);
  annot.setDefaultAppearance("Helv", 5, INK);
  annot.setContents(`ydp-ref:${ref}`);
  annot.setBorderWidth(0);
  annot.setOpacity(0.03);
  annot.update();
}

/** Número 0..1 estable a partir de la página y el código: la posición de las marcas varía por página pero es reproducible. */
function jitter(ref: string, page: number, salt: number): number {
  let h = 2166136261;
  for (const c of `${ref}:${page}:${salt}`) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return ((h >>> 0) % 1000) / 1000;
}

/**
 * Marca de agua PERSONAL y discreta, horneada en el contenido (no queda como anotación que un visor pueda borrar):
 *  - el isotipo de la marca, grande y muy tenue, centrado;
 *  - nombre y correo DENTRO del cuerpo de la página, en 3 sitios que cambian de una página a otra (recortar un margen
 *    no los quita) y en forma de imagen (no se seleccionan ni se editan como texto);
 *  - una línea con fecha y código en el margen inferior (también imagen);
 *  - el código de rastreo como texto casi invisible repetido en cada página, y en los metadatos.
 * Todo a poca opacidad y SIN fondo, para no tapar las letras de las recetas. Devuelve un PDF nuevo; el original (en
 * almacenamiento privado) no se toca. Pura (solo `mupdf`): se prueba sin Next.
 */
export function watermarkPdf(input: Buffer, info: WatermarkInfo): Buffer {
  const doc = mupdf.Document.openDocument(input, "application/pdf");
  if (!(doc instanceof mupdf.PDFDocument)) throw new Error("No es un PDF editable.");
  const logo = new mupdf.Image(info.logoPng);
  const who = `${info.name} · ${info.email}`;
  const footer = `Copia personal de ${who} · ${info.date.toISOString().slice(0, 10)} · ref ${info.ref}`;
  try {
    const pages = doc.countPages();
    for (let i = 0; i < pages; i++) {
      const page = doc.loadPage(i);
      try {
        const [x0, y0, x1, y1] = page.getBounds();
        const w = x1 - x0;
        const h = y1 - y0;
        const cx = x0 + w / 2;
        const side = Math.min(w, h) * 0.5;
        const top = y0 + h / 2 - side / 2;

        const stamp = page.createAnnotation("Stamp");
        stamp.setStampImage(logo);
        stamp.setRect([cx - side / 2, top, cx + side / 2, top + side]);
        stamp.setOpacity(0.07);
        stamp.update();

        // Nombre y correo: bajo el isotipo y en dos sitios más del cuerpo (franjas 22-34 % y 66-78 % de la altura).
        addLine(page, who, 11, 0.17, cx, top + side + 4, w - 48);
        addLine(page, who, 9, 0.15, x0 + w * (0.3 + 0.4 * jitter(info.ref, i, 1)), y0 + h * (0.22 + 0.12 * jitter(info.ref, i, 2)), w - 48);
        addLine(page, who, 9, 0.15, x0 + w * (0.3 + 0.4 * jitter(info.ref, i, 3)), y0 + h * (0.66 + 0.12 * jitter(info.ref, i, 4)), w - 48);
        addLine(page, footer, 6.5, 0.4, cx, y1 - 22, w - 36);

        addHiddenRef(page, info.ref, x0 + w * (0.25 + 0.5 * jitter(info.ref, i, 5)), y0 + h * (0.35 + 0.3 * jitter(info.ref, i, 6)));
        addHiddenRef(page, info.ref, x0 + w * (0.25 + 0.5 * jitter(info.ref, i, 7)), y0 + h * (0.1 + 0.15 * jitter(info.ref, i, 8)));
      } finally {
        page.destroy();
      }
    }
    doc.bake(true, false);
    doc.setMetaData("info:Keywords", `ydp-ref:${info.ref}`);
    return Buffer.from(doc.saveToBuffer("compress").asUint8Array());
  } finally {
    logo.destroy();
    doc.destroy();
  }
}

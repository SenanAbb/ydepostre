/**
 * Borde ondulado de masa/nata: cuelga de la sección sobre la siguiente (hereda el color de su superficie).
 * Dos capas con la misma ondulación a distinto ritmo; la trasera va más tenue y deriva en sentido contrario.
 * Las formas son máscaras SVG que se repiten (ver .wave en globals.css), así que no se deforman en ningún ancho.
 */
export function Wave() {
  return (
    <div className="wave" aria-hidden="true">
      <div className="wave-layer wave-back" />
      <div className="wave-layer wave-front" />
    </div>
  );
}

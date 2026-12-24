import { Scatter } from "@/components/ui/Scatter";

import { ADMIN_WIDTH } from "./AdminShell";

/** Banda de título del panel: fondo cobalto de marca (con utensilios muy tenues) que separa con claridad la cabecera del contenido. */
export function AdminBand() {
  return (
    <div data-surface="cobalt" className="relative overflow-hidden">
      <Scatter tone="light" count={7} spacing={20} seed={61} aspect={0.5} />
      <div className={`${ADMIN_WIDTH} relative z-[3] py-7 sm:py-9`}>
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-gold-300">Administración</p>
        <h1 className="mt-1.5 text-3xl font-bold leading-tight text-on-cobalt sm:text-4xl">Panel de control</h1>
        <p className="mt-1.5 max-w-[60ch] text-[0.95rem] text-on-cobalt-soft">Tienda, cuentas y avisos del equipo.</p>
      </div>
    </div>
  );
}

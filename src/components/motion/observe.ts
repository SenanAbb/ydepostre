/**
 * Observadores de intersección compartidos: uno para "revelar una vez" y otro
 * para "dentro/fuera de pantalla". Un solo observer por tipo en vez de uno por elemento.
 */
type Handler = (visible: boolean) => void;

const onceHandlers = new WeakMap<Element, Handler>();
const toggleHandlers = new WeakMap<Element, Handler>();
let onceIO: IntersectionObserver | undefined;
let toggleIO: IntersectionObserver | undefined;

/** Ejecuta `cb` la primera vez que el elemento entra (con un margen inferior para que no aparezca pegado al borde). */
export function revealOnce(el: Element, cb: () => void): () => void {
  onceIO ??= new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        onceIO?.unobserve(entry.target);
        onceHandlers.get(entry.target)?.(true);
        onceHandlers.delete(entry.target);
      }
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.01 },
  );
  onceHandlers.set(el, () => cb());
  onceIO.observe(el);
  return () => {
    onceIO?.unobserve(el);
    onceHandlers.delete(el);
  };
}

/** Avisa cada vez que el elemento entra o sale de pantalla (para pausar animaciones decorativas fuera de vista). */
export function watchInView(el: Element, cb: Handler): () => void {
  toggleIO ??= new IntersectionObserver(
    (entries) => {
      for (const entry of entries) toggleHandlers.get(entry.target)?.(entry.isIntersecting);
    },
    { rootMargin: "80px 0px 80px 0px", threshold: 0 },
  );
  toggleHandlers.set(el, cb);
  toggleIO.observe(el);
  return () => {
    toggleIO?.unobserve(el);
    toggleHandlers.delete(el);
  };
}

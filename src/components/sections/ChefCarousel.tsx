"use client";

import Image, { type StaticImageData } from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";

import { ChevronIcon, PauseIcon, PlayIcon } from "@/components/ui/Icons";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { cn } from "@/lib/cn";

type Slide = { src: StaticImageData; alt: string; position?: string };

const AUTO_MS = 4500; // decidido con la clienta (~4,5 s)
const SWIPE_PX = 40;

/**
 * Carrusel con fundido cruzado (crossfade).
 * Accesible: botón de pausa (WCAG 2.2.2), pausa con hover/foco/pestaña oculta/fuera de pantalla,
 * la autoplay se detiene al interactuar y no arranca con movimiento reducido,
 * teclado (← →), swipe táctil y diapositivas inactivas fuera del árbol de accesibilidad.
 */
export function ChefCarousel({ slides }: { slides: readonly Slide[] }) {
  const [index, setIndex] = useState(0);
  // null = sin decisión del usuario: la reproducción automática depende de prefers-reduced-motion
  const [userPlaying, setUserPlaying] = useState<boolean | null>(null);
  const reducedMotion = usePrefersReducedMotion();
  const playing = userPlaying ?? !reducedMotion;
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [inView, setInView] = useState(false);
  const [tabVisible, setTabVisible] = useState(true);
  const rootRef = useRef<HTMLDivElement>(null);
  const swipeStart = useRef<number | null>(null);
  const total = slides.length;

  const go = useCallback((n: number) => setIndex(((n % total) + total) % total), [total]);
  /** Una acción del usuario detiene la reproducción automática. */
  const manual = useCallback(
    (n: number) => {
      setUserPlaying(false);
      go(n);
    },
    [go],
  );

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const onVisibility = () => setTabVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  const running = playing && inView && tabVisible && !hovered && !focused;
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setIndex((n) => (n + 1) % total), AUTO_MS);
    return () => clearInterval(id);
  }, [running, total, index]);

  const circleBtn =
    "grid size-11 place-items-center rounded-full bg-crema-50/92 text-cobalt shadow-md backdrop-blur-sm transition-[transform,background-color] duration-200 active:scale-95 [@media(hover:hover)]:hover:bg-crema-50";

  return (
    <div
      ref={rootRef}
      role="group"
      aria-roledescription="carrusel"
      aria-label="Fotos de la pastelera"
      className="relative touch-pan-y select-none overflow-hidden rounded-[2rem] bg-cobalt shadow-photo"
      onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setFocused(false)}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") manual(index - 1);
        if (e.key === "ArrowRight") manual(index + 1);
      }}
      onPointerDown={(e) => {
        if (e.pointerType !== "mouse") swipeStart.current = e.clientX;
      }}
      onPointerUp={(e) => {
        if (swipeStart.current === null) return;
        const dx = e.clientX - swipeStart.current;
        swipeStart.current = null;
        if (Math.abs(dx) > SWIPE_PX) manual(index + (dx < 0 ? 1 : -1));
      }}
    >
      <div className="relative aspect-[4/5]" aria-live={running ? "off" : "polite"}>
        {slides.map((s, n) => (
          <div
            key={s.alt}
            role="group"
            aria-roledescription="diapositiva"
            aria-label={`${n + 1} de ${total}`}
            data-active={n === index ? "" : undefined}
            inert={n !== index}
            className="xfade-slide absolute inset-0"
          >
            <Image
              src={s.src}
              alt={s.alt}
              fill
              placeholder="blur"
              sizes="(min-width: 1024px) 36vw, (min-width: 768px) 44vw, 90vw"
              className="object-cover"
              style={{ objectPosition: s.position }}
            />
          </div>
        ))}
      </div>

      {/* Degradado inferior para que los puntos se lean sobre cualquier foto */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-linear-to-t from-cobalt-900/55 to-transparent" />

      <button
        type="button"
        aria-label={playing ? "Pausar el carrusel" : "Reproducir el carrusel"}
        aria-pressed={!playing}
        onClick={() => setUserPlaying(!playing)}
        className={cn(circleBtn, "absolute right-3 top-3")}
      >
        {playing ? <PauseIcon className="size-5" /> : <PlayIcon className="size-5" />}
      </button>

      <button type="button" aria-label="Foto anterior" onClick={() => manual(index - 1)} className={cn(circleBtn, "absolute left-3 top-1/2 -translate-y-1/2")}>
        <ChevronIcon className="size-5 rotate-180" />
      </button>
      <button type="button" aria-label="Foto siguiente" onClick={() => manual(index + 1)} className={cn(circleBtn, "absolute right-3 top-1/2 -translate-y-1/2")}>
        <ChevronIcon className="size-5" />
      </button>

      <div role="group" aria-label="Elegir foto" className="absolute inset-x-0 bottom-1 flex justify-center">
        {slides.map((s, n) => (
          <button
            key={s.alt}
            type="button"
            aria-label={`Ver foto ${n + 1}`}
            aria-current={n === index}
            onClick={() => manual(n)}
            className="group grid size-10 place-items-center"
          >
            <span
              className={cn(
                "block size-2.5 rounded-full border-2 border-crema-50 transition-[background-color,transform] duration-300",
                n === index ? "scale-125 bg-crema-50" : "bg-transparent",
              )}
            />
          </button>
        ))}
      </div>
    </div>
  );
}

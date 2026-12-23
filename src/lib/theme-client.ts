"use client";

import { META_COLOR, THEME_KEY, type Theme } from "@/lib/theme";

/** Cambia el tema ahora y lo recuerda en este dispositivo (solo en cliente). */
export function setTheme(theme: Theme): void {
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", META_COLOR[theme]);
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Sin almacenamiento (modo privado estricto): el cambio vale solo para esta visita.
  }
}

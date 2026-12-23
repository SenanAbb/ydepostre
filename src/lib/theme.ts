export type Theme = "light" | "dark";

/** Preferencia de tema guardada en este dispositivo. Sin valor, o con cualquier otro: modo claro (el de la marca). */
export const THEME_KEY = "ydp-theme";

export const META_COLOR: Record<Theme, string> = { light: "#FAF1E0", dark: "#111952" };

/**
 * Script que se ejecuta ANTES del primer pintado (en <head>) para fijar `data-theme` en <html> y evitar el parpadeo de
 * claro a oscuro. El modo claro es el predeterminado: solo se pasa a oscuro si la persona lo eligió (no sigue al sistema).
 * Va como cadena porque es un script en línea; mantenerlo mínimo y a prueba de fallos.
 */
export const themeScript = `try{document.documentElement.dataset.theme=localStorage.getItem("${THEME_KEY}")==="dark"?"dark":"light"}catch(e){document.documentElement.dataset.theme="light"}`;

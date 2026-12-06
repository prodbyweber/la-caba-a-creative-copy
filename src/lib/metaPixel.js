/**
 * Eventos personalizados del píxel de Meta.
 * El píxel vive en index.html y solo se carga en el dominio publicado; si no
 * está disponible, la llamada no hace nada y nunca rompe la página.
 */
export function trackMeta(event, params = {}) {
  try {
    if (typeof window === "undefined" || typeof window.fbq !== "function") return;
    window.fbq("trackCustom", event, params);
  } catch {
    /* el píxel nunca debe romper la app */
  }
}
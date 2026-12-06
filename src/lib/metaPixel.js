/** Eventos personalizados del píxel de Meta. Nunca rompen la página. */
export const trackCustom = (event, params) => {
  try {
    if (typeof window !== "undefined" && typeof window.fbq === "function") {
      window.fbq("trackCustom", event, params || {});
    }
  } catch {
    /* el píxel bloqueado nunca debe romper la página */
  }
};
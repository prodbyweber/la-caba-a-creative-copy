// Fuente única de géneros, moods, instrumentación, idiomas y estados.
// Añadir un género aquí lo hace aparecer en todo el flujo de creación y edición.

export const GENRES = [
  "House",
  "Afro House",
  "Afrobeats",
  "Reggaetón",
  "Rap",
  "Hip-Hop",
  "Trap",
  "Dancehall",
  "Pop",
  "Latin Pop",
  "Latin Afro",
  "R&B / Soul",
  "Jersey Club",
  "Electrónica / Dance",
  "Indie / Alternative",
  "Urbano",
  "Otro",
];

export const MOODS = [
  "Nocturno",
  "Enérgico",
  "Melancólico",
  "Romántico",
  "Experimental",
  "Sensual",
  "Épico",
  "Íntimo",
];

export const INSTRUMENTS = ["Guitarras", "Sintetizadores", "Piano", "Vocal chops", "Percusión"];

export const LANGUAGES = ["Español", "Inglés", "Portugués", "Otro"];

export const STATUSES = [
  { key: "demo", label: "Demo", color: "#ff5833", bg: "rgba(255,88,51,0.14)" },
  { key: "production", label: "Producción", color: "#6aa8ff", bg: "rgba(106,168,255,0.14)" },
  { key: "master", label: "Master", color: "#5ed4a0", bg: "rgba(94,212,160,0.14)" },
  { key: "released", label: "Publicada", color: "#c08bff", bg: "rgba(192,139,255,0.14)" },
];

export const FILTERS = [{ key: "all", label: "Todo" }, ...STATUSES.slice(0, 3)];

/** Estados antiguos → nuevos, sin perder información. */
const LEGACY = {
  idea: "demo",
  production: "production",
  mixing: "production",
  mastering: "master",
  completed: "master",
};

export function statusOf(key) {
  const normalized = LEGACY[key] || key || "demo";
  return STATUSES.find((s) => s.key === normalized) || STATUSES[0];
}

export const MAX_STORY = 400;
export const MAX_AUDIO_MB = 60;
export const MIN_COVER_PX = 600;
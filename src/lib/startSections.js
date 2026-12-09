/** Secciones de la página /start que el panel puede ocultar. */
export const START_SECTIONS = [
  { key: "colaboraciones", label: "Colaboraciones", desc: "Franja de logos bajo el vídeo." },
  { key: "comparativa", label: "¿Te suena? / Con La Cabaña", desc: "Comparativa de dos columnas." },
  { key: "plataforma", label: "La plataforma", desc: "Características del programa." },
  { key: "metodologia", label: "Metodología", desc: "Etapas del proceso." },
  { key: "artistas", label: "Artistas", desc: "Carrusel de artistas." },
  { key: "demos", label: "Demo & Master", desc: "Comparativa de audio." },
  { key: "testimonios", label: "Experiencias", desc: "Tarjetas verticales de vídeo." },
  { key: "proyectos", label: "Proyectos", desc: "Proyectos seleccionados." },
  { key: "quien", label: "De quién soy", desc: "Presentación y entrevista." },
  { key: "trayectoria", label: "Trayectoria", desc: "Cifras de trayectoria." },
  { key: "formulario", label: "Entrar a La Cabaña", desc: "Formulario de solicitud." },
];

const KNOWN = new Set(START_SECTIONS.map((section) => section.key));

/** Solo claves conocidas y sin duplicados. */
export function normalizeHiddenSections(value) {
  if (!Array.isArray(value)) return [];
  return [...new Set(value.filter((key) => KNOWN.has(key)))];
}
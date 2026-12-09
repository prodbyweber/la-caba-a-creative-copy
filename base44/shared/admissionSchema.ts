/**
 * Contrato compartido del formulario de admisión: opciones, validación y
 * calificación. El servidor valida siempre por su cuenta.
 * Ocho pasos: datos · país · etapa · géneros · enlace (opcional) · proyecto ·
 * inversión · inicio.
 */

export const PROJECT_STAGES = [
  "Estoy comenzando y quiero encontrar mi identidad artística.",
  "Tengo ideas y demos, pero necesito convertirlas en canciones.",
  "Ya he publicado música y quiero evolucionar mi sonido.",
  "Estoy desarrollando un proyecto profesional y quiero dar el siguiente paso.",
  "Tengo un catálogo y experiencia, pero necesito una dirección más clara.",
];

export const GENRES = [
  "Pop",
  "R&B / Soul",
  "Afrobeats",
  "Reggaetón",
  "Hip-Hop / Trap",
  "Jersey Club",
  "House / Electronic",
  "Indie / Alternativo",
  "Otro",
];

export const RELEASE_TYPES = [
  "Un single.",
  "Varios singles.",
  "Un EP.",
  "Un álbum.",
  "Todavía estoy definiendo mi próximo proyecto.",
];

export const AVAILABILITY = [
  "Lo antes posible.",
  "La próxima semana.",
  "Durante el próximo mes.",
  "En los próximos 2–3 meses.",
  "Todavía no tengo una fecha definida.",
];

export const BUDGETS = [
  "Puedo asumir una inversión desde 2.000 €.",
  "Me interesa, pero necesitaría valorar un pago fraccionado.",
  "Mi presupuesto actual está entre los 700 € a 1200€",
  "Ahora mismo no cuento con presupuesto para invertir.",
];

/** Presupuesto del formulario de /start (tramos de inversión). */
export const START_BUDGETS = [
  "Entre 300 € y 600 €.",
  "Entre 700 € y 1.200 €.",
  "Entre 1.200 € y 2.000 €.",
  "Más de 2.000 €.",
  "Actualmente no cuento con presupuesto para invertir.",
];

export const START_NO_BUDGET = "Actualmente no cuento con presupuesto para invertir.";

export const ALL_BUDGETS = [...BUDGETS, ...START_BUDGETS];

export const COMMITMENTS = [
  "Estoy explorando posibilidades.",
  "Quiero avanzar, pero todavía estoy organizándome.",
  "Estoy dispuesto a dedicar tiempo y recursos.",
  "Mi proyecto es una prioridad.",
  "Estoy completamente comprometido con llevar mi música al siguiente nivel.",
];

export const DECISIONS = [
  "Sí, yo tomo las decisiones.",
  "La decisión la comparto con mi socio o equipo.",
  "Necesito consultarlo con mi pareja, familia u otra persona.",
];

export const MIN_AGE = 18;

/** Respuesta de disponibilidad sin equivalente en HubSpot: se traduce al enviar. */
export const NO_DATE = "Todavía no tengo una fecha definida.";
export const EXPLORING = "Estoy explorando opciones por ahora.";
export const NO_BUDGET = "Ahora mismo no cuento con presupuesto para invertir.";
export const FRACTIONED = "Me interesa, pero necesitaría valorar un pago fraccionado.";
export const INVESTMENT_2K = "Puedo asumir una inversión desde 2.000 €.";
export const BUDGET_700_1200 = "Mi presupuesto actual está entre los 700 € a 1200€";

export const QUALIFICATION = {
  APTO: "APTO PARA AGENDAR",
  EXPLORANDO: "EN EXPLORACIÓN",
  REVISION: "REVISIÓN MANUAL",
  NO_APTO: "NO APTO",
  SIN_PRESUPUESTO: "SIN PRESUPUESTO DISPONIBLE",
};

export const norm = (value: unknown) =>
  String(value ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[\u2010-\u2015\u2212]/g, "-")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/[.;,]+$/, "");

/** Edad exacta a partir de AAAA-MM-DD, contando día y mes. */
export function ageFromBirthDate(value: unknown): number | null {
  const match = String(value ?? "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const today = new Date();
  let age = today.getFullYear() - year;
  const beforeBirthday =
    today.getMonth() + 1 < month || (today.getMonth() + 1 === month && today.getDate() < day);
  if (beforeBirthday) age -= 1;
  if (age < 0 || age > 120) return null;
  return age;
}

/** Calificación interna: solo depende del presupuesto. */
export function qualify(budget: string) {
  const value = norm(budget);
  if (!value) return QUALIFICATION.SIN_PRESUPUESTO;
  if (value === norm(NO_BUDGET) || value === norm(START_NO_BUDGET)) {
    return QUALIFICATION.SIN_PRESUPUESTO;
  }
  const payable = [
    INVESTMENT_2K,
    FRACTIONED,
    BUDGET_700_1200,
    ...START_BUDGETS.filter((item) => item !== START_NO_BUDGET),
  ];
  if (payable.some((item) => norm(item) === value)) return QUALIFICATION.APTO;
  return QUALIFICATION.SIN_PRESUPUESTO;
}

function text_of(value: unknown, max = 4000) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

/**
 * Añade https:// si falta y devuelve el enlace normalizado.
 * El enlace es opcional: vacío devuelve "" y no es un error.
 */
export function musicUrl(value: string) {
  const text = text_of(value, 500);
  if (!text) return "";
  const withProto = /^https?:\/\//i.test(text) ? text : `https://${text.replace(/^\/+/, "")}`;
  try {
    const url = new URL(withProto);
    if (!url.hostname.includes(".")) return "";
    return url.toString();
  } catch {
    return "";
  }
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const list = (value: unknown, allowed: string[], max = 20) =>
  Array.isArray(value)
    ? value
        .map((item) => text_of(item, 300))
        .filter((item) => item && allowed.includes(item))
        .slice(0, max)
    : [];

const pick = (value: unknown, allowed: string[]) => {
  const clean = text_of(value, 400);
  return allowed.includes(clean) ? clean : "";
};

/** Fecha AAAA-MM-DD válida y no futura; si no, "". */
function dateOf(value: unknown) {
  const text = text_of(value, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return "";
  const date = new Date(`${text}T12:00:00`);
  if (Number.isNaN(date.getTime()) || date.getTime() > Date.now()) return "";
  return text;
}

/** Usuario de Instagram: se guarda siempre con @. */
function handle(value: unknown) {
  const text = text_of(value, 100).replace(/\s+/g, "").replace(/^@+/, "");
  return text ? `@${text}` : "";
}

export type AdmissionPayload = {
  first_name: string;
  last_name: string;
  artist_name: string;
  birth_date: string;
  email: string;
  instagram: string;
  phone: string;
  country: string;
  city: string;
  project_stage: string;
  genres: string[];
  music_link: string;
  release_type: string;
  budget: string;
  commitment: string;
  decision_maker: string;
  project_description: string;
  availability: string;
};

export function validateAdmission(body: any): {
  data: AdmissionPayload;
  errors: Record<string, string>;
} {
  const data: AdmissionPayload = {
    first_name: text_of(body?.first_name, 120),
    last_name: text_of(body?.last_name, 120),
    artist_name: text_of(body?.artist_name, 120),
    birth_date: dateOf(body?.birth_date),
    email: text_of(body?.email, 200).toLowerCase(),
    instagram: handle(body?.instagram),
    phone: text_of(body?.phone, 40),
    country: text_of(body?.country, 120),
    city: text_of(body?.city, 120),
    project_stage: pick(body?.project_stage, PROJECT_STAGES),
    genres: list(body?.genres, GENRES),
    music_link: musicUrl(body?.music_link),
    release_type: pick(body?.release_type, RELEASE_TYPES),
    budget: pick(body?.budget, ALL_BUDGETS),
    commitment: pick(body?.commitment, COMMITMENTS),
    decision_maker: pick(body?.decision_maker, DECISIONS),
    project_description: text_of(body?.project_description, 4000),
    availability: pick(body?.availability, AVAILABILITY),
  };

  const errors: Record<string, string> = {};
  if (!data.first_name) errors.first_name = "El nombre es obligatorio.";
  if (!data.last_name) errors.last_name = "El apellido es obligatorio.";
  if (!EMAIL_RE.test(data.email)) errors.email = "El correo no es válido.";
  if (!data.phone) errors.phone = "El teléfono es obligatorio.";
  if (!data.country) errors.country = "El país es obligatorio.";
  if (!data.project_stage) errors.project_stage = "Selecciona la etapa del proyecto.";
  if (!data.genres.length) errors.genres = "Selecciona al menos un género.";
  if (!data.release_type) errors.release_type = "Selecciona el tipo de proyecto.";
  if (!data.budget) errors.budget = "Selecciona el presupuesto.";
  if (!data.availability) errors.availability = "Selecciona la disponibilidad.";

  return { data, errors };
}

/** Respuestas saneadas de un borrador: solo se acepta lo que existe en el contrato. */
export function parseAnswers(body: any): AdmissionPayload {
  return {
    first_name: text_of(body?.first_name, 120),
    last_name: text_of(body?.last_name, 120),
    artist_name: text_of(body?.artist_name, 120),
    birth_date: dateOf(body?.birth_date),
    email: text_of(body?.email, 200).toLowerCase(),
    instagram: handle(body?.instagram),
    phone: text_of(body?.phone, 40),
    country: text_of(body?.country, 120),
    city: text_of(body?.city, 120),
    project_stage: pick(body?.project_stage, PROJECT_STAGES),
    genres: list(body?.genres, GENRES),
    music_link: musicUrl(body?.music_link),
    release_type: pick(body?.release_type, RELEASE_TYPES),
    budget: pick(body?.budget, ALL_BUDGETS),
    commitment: pick(body?.commitment, COMMITMENTS),
    decision_maker: pick(body?.decision_maker, DECISIONS),
    project_description: text_of(body?.project_description, 4000),
    availability: pick(body?.availability, AVAILABILITY),
  };
}

const STEP_MESSAGES: Record<string, string> = {
  first_name: "Escribe tu nombre.",
  last_name: "Escribe tu apellido.",
  birth_date: "Indica tu fecha de nacimiento.",
  email: "Revisa tu correo electrónico.",
  phone: "Necesitamos un teléfono de contacto.",
  country: "Indica dónde te ubicas.",
  project_stage: "Elige la opción que mejor te represente.",
  genres: "Elige al menos un género.",
  music_link: "Escribe un enlace válido (por ejemplo, https://open.spotify.com/...).",
  release_type: "Elige qué te gustaría crear.",
  budget: "Elige la opción que mejor refleje tu situación.",
  commitment: "Elige el nivel de compromiso que puedes asumir.",
  decision_maker: "Elige quién toma la decisión.",
  availability: "Elige cuándo te gustaría comenzar.",
};

/** Ocho pantallas. El enlace de música (5) es opcional. */
const STEP_FIELDS: Record<number, string[]> = {
  1: ["first_name", "last_name", "email", "phone"],
  2: ["country"],
  3: ["project_stage"],
  4: ["genres"],
  5: [],
  6: ["release_type"],
  7: ["budget"],
  8: ["availability"],
};

/** Trece pantallas del formulario de /start, con la cualificación ampliada. */
const START_STEP_FIELDS: Record<number, string[]> = {
  1: ["first_name", "last_name", "birth_date"],
  2: ["email"],
  3: ["phone"],
  4: ["country"],
  5: ["genres"],
  6: ["project_stage"],
  7: ["release_type"],
  8: ["budget"],
  9: ["commitment"],
  10: ["decision_maker"],
  11: [],
  12: [],
  13: ["availability"],
};

export const START_STEPS = 13;

/** Validación de la pantalla que se está guardando. */
export function validateStep(step: number, data: any, flow = "admision") {
  const errors: Record<string, string> = {};
  const start = flow === "start";

  ((start ? START_STEP_FIELDS : STEP_FIELDS)[step] || []).forEach((key) => {
    const value = data?.[key];
    const empty = Array.isArray(value) ? !value.length : !String(value ?? "").trim();
    if (empty) errors[key] = STEP_MESSAGES[key] || "Campo obligatorio.";
  });

  if (start && step === 1 && String(data?.birth_date ?? "").trim()) {
    const age = ageFromBirthDate(data.birth_date);
    if (age === null) errors.birth_date = "Revisa la fecha de nacimiento.";
    else if (age < MIN_AGE) {
      errors.birth_date = `Debes tener al menos ${MIN_AGE} años para solicitar la admisión.`;
    }
  }

  if (data?.email && !EMAIL_RE.test(data.email)) errors.email = "Revisa tu correo electrónico.";
  if (data?.phone && !/^\+\d{6,15}$/.test(data.phone)) errors.phone = "Revisa el número de teléfono.";
  if (String(data?.music_link ?? "").trim() && !musicUrl(data.music_link)) {
    errors.music_link = STEP_MESSAGES.music_link;
  }

  return errors;
}
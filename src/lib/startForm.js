/**
 * Formulario de /start: mismas preguntas, opciones y validación que /admision,
 * repartidas en trece pantallas de una sola pregunta.
 */
import { normalizeMusicLink } from "@/lib/admissionScreens";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^\+\d{6,15}$/;
const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

export const TOTAL_STEPS = 13;

/** Paso del backend de admisión que se guarda al terminar cada pantalla. */
export const BACKEND_STEP = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13];

/** Fecha local en formato YYYY-MM-DD (sin desfases de zona horaria). */
export function isoToday() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

/** "YYYY-MM-DD" → Date a medianoche local. Devuelve null si no es una fecha real. */
export function parseBirthDate(value) {
  const match = DATE_RE.exec(String(value || ""));
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day);
  if (
    date.getFullYear() !== year ||
    date.getMonth() + 1 !== month ||
    date.getDate() !== day
  ) {
    return null;
  }
  return date;
}

/**
 * Edad exacta: resta un año si el cumpleaños de este año aún no ha llegado.
 * Compara año, mes y día por separado, así que el 29 de febrero también cuadra.
 */
export function ageFromBirthDate(value, today = new Date()) {
  const date = parseBirthDate(value);
  if (!date) return null;
  let age = today.getFullYear() - date.getFullYear();
  const month = today.getMonth() + 1;
  const day = today.getDate();
  if (month < date.getMonth() + 1 || (month === date.getMonth() + 1 && day < date.getDate())) {
    age -= 1;
  }
  return age >= 0 ? age : null;
}

/** Una pantalla por índice: nombre · edad · correo · teléfono · ubicación ·
 *  etapa · géneros · proyecto · presupuesto · compromiso · enlace (opcional) ·
 *  historia · inicio. */
export function validateStartStep(step, data) {
  const errors = {};

  if (step === 0) {
    if (!String(data.first_name || "").trim()) errors.first_name = "Escribe tu nombre.";
    if (!String(data.last_name || "").trim()) errors.last_name = "Escribe tu apellido.";
  }
  if (step === 1) {
    const raw = String(data.age ?? "").trim();
    const age = Number(raw);
    if (!raw) errors.age = "Indica tu edad.";
    else if (!Number.isInteger(age) || age < 1 || age > 120) errors.age = "Revisa tu edad.";
    else if (age < 18) errors.age = "Necesitas tener al menos 18 años para entrar en el programa.";
  }
  if (step === 2 && !EMAIL_RE.test(String(data.email || "").trim())) {
    errors.email = "Revisa tu correo electrónico.";
  }
  if (step === 3 && !PHONE_RE.test(String(data.phone || "").trim())) {
    errors.phone = "Revisa el número de teléfono.";
  }
  if (step === 4 && !String(data.country || "").trim()) {
    errors.country = "Indica dónde te ubicas.";
  }
  if (step === 5 && !data.project_stage) {
    errors.project_stage = "Elige la opción que mejor te represente.";
  }
  if (step === 6 && !(data.genres || []).length) {
    errors.genres = "Elige al menos un género.";
  }
  if (step === 7 && !data.release_type) {
    errors.release_type = "Elige qué te gustaría crear.";
  }
  if (step === 8 && !data.budget) {
    errors.budget = "Elige la opción que mejor refleje tu situación.";
  }
  if (step === 9 && !data.commitment) {
    errors.commitment = "Elige la opción que mejor te represente.";
  }
  if (step === 10) {
    const link = String(data.music_link || "").trim();
    if (link && !normalizeMusicLink(link)) {
      errors.music_link = "Escribe un enlace válido (por ejemplo, https://open.spotify.com/...).";
    }
  }
  if (step === 11 && !String(data.about_project || "").trim()) {
    errors.about_project = "Cuéntanos un poco antes de seguir.";
  }
  if (step === 12 && !data.availability) {
    errors.availability = "Elige cuándo te gustaría comenzar.";
  }

  return errors;
}
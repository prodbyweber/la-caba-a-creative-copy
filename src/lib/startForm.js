/**
 * Formulario de /start: las preguntas de admisión más la cualificación del
 * artista, repartidas en trece pantallas de una sola pregunta.
 */
import { MIN_AGE, normalizeMusicLink } from "@/lib/admissionScreens";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^\+\d{6,15}$/;

export const TOTAL_STEPS = 13;

/** Paso del backend de admisión que se guarda al terminar cada pantalla. */
export const BACKEND_STEP = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, null];

/** Edad exacta a partir de AAAA-MM-DD, contando día y mes. */
export function ageFromBirthDate(value) {
  const match = String(value || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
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

export function validateStartStep(step, data) {
  const errors = {};

  if (step === 0) {
    if (!String(data.first_name || "").trim()) errors.first_name = "Escribe tu nombre.";
    if (!String(data.last_name || "").trim()) errors.last_name = "Escribe tu apellido.";
    if (!String(data.birth_date || "").trim()) {
      errors.birth_date = "Indica tu fecha de nacimiento.";
    } else {
      const age = ageFromBirthDate(data.birth_date);
      if (age === null) errors.birth_date = "Revisa la fecha de nacimiento.";
      else if (age < MIN_AGE) {
        errors.birth_date = `Debes tener al menos ${MIN_AGE} años para solicitar la admisión.`;
      }
    }
  }
  if (step === 1 && !EMAIL_RE.test(String(data.email || "").trim())) {
    errors.email = "Revisa tu correo electrónico.";
  }
  if (step === 2 && !PHONE_RE.test(String(data.phone || "").trim())) {
    errors.phone = "Revisa el número de teléfono.";
  }
  if (step === 3 && !String(data.country || "").trim()) {
    errors.country = "Indica dónde te ubicas.";
  }
  if (step === 5 && !data.project_stage) {
    errors.project_stage = "Elige la opción que mejor te represente.";
  }
  if (step === 4 && !(data.genres || []).length) {
    errors.genres = "Elige al menos un género.";
  }
  if (step === 6 && !data.release_type) {
    errors.release_type = "Elige qué te gustaría crear.";
  }
  if (step === 7 && !data.budget) {
    errors.budget = "Elige la opción que mejor refleje tu situación.";
  }
  if (step === 8 && !data.commitment) {
    errors.commitment = "Elige el nivel de compromiso que puedes asumir.";
  }
  if (step === 9 && !data.decision_maker) {
    errors.decision_maker = "Elige quién toma la decisión.";
  }
  if (step === 11) {
    const link = String(data.music_link || "").trim();
    if (link && !normalizeMusicLink(link)) {
      errors.music_link = "Escribe un enlace válido (por ejemplo, https://open.spotify.com/...).";
    }
  }
  if (step === 12 && !data.availability) {
    errors.availability = "Elige cuándo te gustaría comenzar.";
  }

  return errors;
}
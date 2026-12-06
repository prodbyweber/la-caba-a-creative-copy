/**
 * Formulario de /start: mismas preguntas, opciones y validación que /admision,
 * repartidas en diez pantallas de una sola pregunta.
 */
import { normalizeMusicLink } from "@/lib/admissionScreens";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^\+\d{6,15}$/;

export const TOTAL_STEPS = 10;

/** Paso del backend de admisión que se guarda al terminar cada pantalla. */
export const BACKEND_STEP = [null, null, 1, 2, 3, 4, 5, 6, 7, null];

export function validateStartStep(step, data) {
  const errors = {};

  if (step === 0) {
    if (!String(data.first_name || "").trim()) errors.first_name = "Escribe tu nombre.";
    if (!String(data.last_name || "").trim()) errors.last_name = "Escribe tu apellido.";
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
  if (step === 4 && !data.project_stage) {
    errors.project_stage = "Elige la opción que mejor te represente.";
  }
  if (step === 5 && !(data.genres || []).length) {
    errors.genres = "Elige al menos un género.";
  }
  if (step === 6) {
    const link = String(data.music_link || "").trim();
    if (link && !normalizeMusicLink(link)) {
      errors.music_link = "Escribe un enlace válido (por ejemplo, https://open.spotify.com/...).";
    }
  }
  if (step === 7 && !data.release_type) {
    errors.release_type = "Elige qué te gustaría crear.";
  }
  if (step === 8 && !data.budget) {
    errors.budget = "Elige la opción que mejor refleje tu situación.";
  }
  if (step === 9 && !data.availability) {
    errors.availability = "Elige cuándo te gustaría comenzar.";
  }

  return errors;
}
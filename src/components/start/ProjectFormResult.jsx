import React from "react";
import BookingScreen from "@/components/admision/BookingScreen";
import { QUALIFIED_STATUS } from "@/lib/admissionScreens";

/** Resultado del formulario: solo el presupuesto decide si se agenda. */
export default function ProjectFormResult({ qualification, settings, booking, onBook }) {
  const qualified = qualification === QUALIFIED_STATUS;

  if (!qualified) {
    return (
      <div className="sf-result">
        <h3 className="sf-result__title">Gracias por compartir tu proyecto.</h3>
        <p className="sf-result__text">
          Hemos recibido tu información correctamente. En Cabaña Creative creemos que cada
          proyecto tiene su momento. Sigue desarrollando tu propuesta y vuelve a contactarnos
          cuando tengas disponibilidad para invertir en esta etapa.
        </p>
      </div>
    );
  }

  // El texto de la reserva vive en la cabecera: aquí solo el botón y la agenda.
  return (
    <div className="sf-result sf-result--booking">
      {!booking ? (
        <button type="button" className="sf-next sf-result__cta" onClick={onBook}>
          Agendar sesión de descubrimiento
        </button>
      ) : (
        <BookingScreen settings={settings} bare />
      )}
    </div>
  );
}
import React from "react";
import BookingScreen from "@/components/admision/BookingScreen";
import { QUALIFIED_STATUS } from "@/lib/admissionScreens";

/** Resultado del formulario: solo el presupuesto decide si se agenda. */
export default function ProjectFormResult({ qualification, settings, booking, onBook }) {
  const qualified = qualification === QUALIFIED_STATUS;
  const spots = Number(settings?.available_spots || 7);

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

  return (
    <div className="sf-result">
      <h3 className="sf-result__title">Tu proyecto ha pasado a la siguiente etapa.</h3>
      <p className="sf-result__text">Tu propuesta encaja con lo que buscamos.</p>

      <p className="sf-result__spots">
        <strong>{spots} plazas disponibles</strong>
      </p>

      {!booking ? (
        <button type="button" className="sf-next sf-result__cta" onClick={onBook}>
          Agendar sesión de descubrimiento
        </button>
      ) : (
        <BookingScreen settings={settings} />
      )}
    </div>
  );
}
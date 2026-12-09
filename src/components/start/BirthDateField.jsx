import React from "react";
import { ageFromBirthDate, isoToday } from "@/lib/startForm";

/**
 * Fecha de nacimiento con el selector nativo (calendario del sistema) y la
 * edad calculada al momento con año, mes y día exactos.
 */
export default function BirthDateField({ id, value, onChange, placeholder }) {
  const age = ageFromBirthDate(value);

  return (
    <label className="sf-field" htmlFor={id}>
      <span className="sf-label">Fecha de nacimiento</span>
      <input
        id={id}
        className="sf-input sf-input--date"
        type="date"
        value={value || ""}
        max={isoToday()}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
      />
      {age !== null ? (
        <p className="sf-age">
          Tienes <strong>{age}</strong> {age === 1 ? "año" : "años"}.
        </p>
      ) : null}
    </label>
  );
}
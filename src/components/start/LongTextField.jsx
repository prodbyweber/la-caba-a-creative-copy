import React from "react";

/** Campo de texto largo para respuestas abiertas, con el mismo estilo del formulario. */
export default function LongTextField({ id, value, onChange, placeholder, rows = 6 }) {
  return (
    <label className="sf-field" htmlFor={id}>
      <textarea
        id={id}
        className="sf-input sf-textarea"
        rows={rows}
        value={value || ""}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}
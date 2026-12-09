import React from "react";

/** Texto largo: misma línea de campo que el resto del formulario. */
export default function LongTextField({ id, label, value, onChange, placeholder, rows = 5 }) {
  return (
    <label className="sf-field" htmlFor={id}>
      {label ? <span className="sf-label">{label}</span> : null}
      <textarea
        id={id}
        className="sf-input sf-textarea"
        rows={rows}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
      />
    </label>
  );
}
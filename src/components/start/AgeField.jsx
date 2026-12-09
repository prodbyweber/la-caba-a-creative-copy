import React from "react";

/** Edad declarada por la persona: solo el número de años. */
export default function AgeField({ id, value, onChange }) {
  return (
    <label className="sf-field" htmlFor={id}>
      <span className="sf-label">Años</span>
      <input
        id={id}
        className="sf-input"
        type="number"
        inputMode="numeric"
        min={18}
        max={99}
        step={1}
        value={value}
        placeholder="Ej. 24"
        onChange={(event) => onChange(String(event.target.value).replace(/[^\d]/g, ""))}
      />
    </label>
  );
}
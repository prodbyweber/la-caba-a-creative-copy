import React from "react";

// Cifras fijas: nunca arrancan en 0 ni dependen de una animación.
const ROWS = [
  { value: "+100", label: "Artistas desarrollados" },
  { value: "+1M", label: "Reproducciones" },
  { value: "+30", label: "Países" },
];

export default function StatsSection() {
  return (
    <section className="fa-statsrow" aria-labelledby="trayectoria-title">
      <div className="fa-wrap">
        <h2 className="sr-only" id="trayectoria-title">
          Trayectoria
        </h2>
        <div className="fa-statsrow__grid">
          {ROWS.map((row) => (
            <div className="fa-statsrow__cell" key={row.label}>
              <span className="fa-statsrow__value">{row.value}</span>
              <span className="fa-statsrow__label">{row.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
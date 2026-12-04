import React from "react";
import { STATS } from "./constants";

function formatValue(value, prefix = "") {
  if (value === null || value === undefined) return "";
  if (value >= 1000000) {
    const m = value / 1000000;
    return `${prefix}${m >= 10 || Number.isInteger(m) ? Math.round(m) : m.toFixed(1)}M`;
  }
  if (value >= 1000) {
    const k = value / 1000;
    return `${prefix}${k >= 10 || Number.isInteger(k) ? Math.round(k) : k.toFixed(1)}K`;
  }
  return `${prefix}${Math.round(value)}`;
}

/** Cifras reales como texto fijo; la aparición la resuelve el reveal de la sección. */
export default function Stats3() {
  return (
    <section className="ccl-snap ccl-snap--cream ccl-cifras" id="cifras">
      <div className="ccl-wrap ccl-snap__inner">
        <span className="ccl-eyebrow">Cabaña en cifras</span>
        <h2 className="ccl-display ccl-h2" style={{ marginTop: 12 }}>
          Números de la casa.
        </h2>

        <div className="ccl-stats">
          {STATS.map((stat) => (
            <div key={stat.label} className="ccl-stat">
              <div className="ccl-stat__value">{formatValue(stat.value, stat.prefix)}</div>
              <div className="ccl-stat__label">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
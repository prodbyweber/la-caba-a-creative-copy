import React, { useEffect, useRef, useState } from "react";
import Reveal from "@/components/fullaccess/Reveal";

const ROWS = [
  { value: 100, prefix: "+", suffix: "", label: "Artistas desarrollados" },
  { value: 1, prefix: "+", suffix: "M", label: "Reproducciones" },
  { value: 30, prefix: "+", suffix: "", label: "Países" },
];

const reduced = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const finalText = (row) => `${row.prefix}${row.value}${row.suffix}`;

/**
 * Trayectoria: tres cifras fijas. El texto final siempre está en el HTML;
 * el conteo es solo un adorno y nunca arranca en cero.
 */
export default function TrayectoriaSection() {
  const boxRef = useRef(null);
  const [values, setValues] = useState(() => ROWS.map((row) => row.value));

  useEffect(() => {
    const box = boxRef.current;
    if (!box || reduced() || typeof IntersectionObserver === "undefined") return undefined;

    let frame = 0;
    const start = (values) => {
      const from = values.map((value) => Math.round(value * 0.62));
      const begin = performance.now();
      const tick = (now) => {
        const k = Math.min(1, (now - begin) / 900);
        const eased = 1 - Math.pow(1 - k, 3);
        setValues(values.map((value, i) => Math.round(from[i] + (value - from[i]) * eased)));
        if (k < 1) frame = window.requestAnimationFrame(tick);
      };
      frame = window.requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        start(ROWS.map((row) => row.value));
      },
      { threshold: 0.4 }
    );
    observer.observe(box);
    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <section className="fa-traj" id="trayectoria" aria-labelledby="trayectoria-title">
      <div className="fa-wrap">
        <Reveal variant="title">
          <h2 className="fa-display fa-traj__title" id="trayectoria-title">
            Trayectoria
          </h2>
        </Reveal>

        <div className="fa-traj__row" ref={boxRef}>
          {ROWS.map((row, index) => (
            <Reveal className="fa-traj__cell" key={row.label} delay={index * 80}>
              <span className="fa-traj__value">
                {row.prefix}
                {values[index]}
                {row.suffix}
              </span>
              <span className="fa-traj__label">{row.label}</span>
              <span className="sr-only">{finalText(row)}</span>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
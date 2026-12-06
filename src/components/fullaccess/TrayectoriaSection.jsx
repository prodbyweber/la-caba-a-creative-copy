import React, { useEffect, useMemo, useRef, useState } from "react";
import Reveal from "@/components/fullaccess/Reveal";

const reduced = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const isNumber = (value) =>
  value !== "" && value !== null && value !== undefined && Number.isFinite(Number(value));

/**
 * Trayectoria: las cifras reales de la trayectoria. El número final está siempre
 * en el HTML; el conteo solo acompaña cuando la sección entra en pantalla.
 */
export default function TrayectoriaSection({ stats = [] }) {
  const boxRef = useRef(null);
  const targets = useMemo(() => stats.map((row) => (isNumber(row.value) ? Number(row.value) : 0)), [stats]);
  const targetsRef = useRef(targets);
  targetsRef.current = targets;

  const [values, setValues] = useState(targets);

  useEffect(() => {
    const box = boxRef.current;
    if (!box || reduced() || typeof IntersectionObserver === "undefined") return undefined;

    let frame = 0;
    const run = () => {
      const final = targetsRef.current;
      const from = final.map((value) => Math.round(value * 0.6));
      const begin = performance.now();
      const tick = (now) => {
        const k = Math.min(1, (now - begin) / 1100);
        const eased = 1 - Math.pow(1 - k, 3);
        setValues(final.map((value, i) => Math.round(from[i] + (value - from[i]) * eased)));
        if (k < 1) frame = window.requestAnimationFrame(tick);
      };
      frame = window.requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        run();
      },
      { threshold: 0.35 }
    );
    observer.observe(box);
    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(frame);
    };
  }, []);

  if (!stats.length) return null;

  return (
    <section className="fa-traj" id="trayectoria" aria-labelledby="trayectoria-title">
      <div className="fa-wrap">
        <Reveal variant="title">
          <h2 className="fa-display fa-traj__title" id="trayectoria-title">
            Trayectoria
          </h2>
        </Reveal>

        <div className="fa-traj__row" ref={boxRef}>
          {stats.map((row, index) => (
            <Reveal className="fa-traj__cell" key={row.id || row.label} delay={index * 80}>
              <span className="fa-traj__value">
                {row.prefix || ""}
                {isNumber(row.value) ? values[index] ?? row.value : row.value}
                {row.suffix || ""}
              </span>
              <span className="fa-traj__label">{row.label}</span>
              {row.note ? <span className="fa-traj__note">{row.note}</span> : null}
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
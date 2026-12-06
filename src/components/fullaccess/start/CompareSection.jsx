import React from "react";
import { Check, X } from "lucide-react";
import Reveal from "@/components/fullaccess/start/Reveal";
import { COMPARE } from "@/lib/startVsl";

export default function CompareSection() {
  return (
    <section className="vsl-sec vsl-sec--mid vsl-sec--line" id="comparativa">
      <div className="fa-wrap">
        <div className="vsl-compare">
          <Reveal className="vsl-card">
            <h2 className="vsl-card__title">Sin dirección</h2>
            <ul className="vsl-card__list">
              {COMPARE.without.map((item) => (
                <li key={item}>
                  <X size={15} aria-hidden="true" color="rgba(241,239,232,0.4)" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={80} className="vsl-card vsl-card--win">
            <h2 className="vsl-card__title">Con La Cabaña</h2>
            <ul className="vsl-card__list">
              {COMPARE.with.map((item) => (
                <li key={item}>
                  <Check size={15} aria-hidden="true" color="#ff5833" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
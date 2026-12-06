import React from "react";
import { Check, X } from "lucide-react";
import Reveal from "@/components/fullaccess/Reveal";

const Chart = ({ good = false }) => (
  <svg className="fa-chart" viewBox="0 0 220 54" aria-hidden="true" focusable="false">
    <polyline
      className={`fa-chart__line fa-chart__line--${good ? "good" : "bad"}`}
      points={
        good
          ? "2,46 28,40 54,42 80,30 106,32 132,20 158,22 184,10 216,4"
          : "2,14 28,26 54,18 80,34 106,24 132,40 158,30 184,46 216,38"
      }
    />
  </svg>
);

/** Comparativa en dos bloques: de dónde vienes y a dónde vas. */
export default function ComparisonSection({ suena = [], cabana = [] }) {
  return (
    <section className="fa-comp" id="comparativa">
      <div className="fa-wrap">
        <div className="fa-comp__grid">
          {suena.length ? (
            <Reveal className="fa-compcard fa-compcard--bad" delay={0}>
              <h2 className="fa-compcard__title">¿Te suena?</h2>
              <Chart />

              <ul className="fa-compcard__list">
                {suena.map((item) => (
                  <li key={item.id}>
                    <span className="fa-compcard__icon fa-compcard__icon--bad" aria-hidden="true">
                      <X size={12} strokeWidth={3} />
                    </span>
                    {item.text}
                  </li>
                ))}
              </ul>
            </Reveal>
          ) : null}

          {cabana.length ? (
            <Reveal className="fa-compcard fa-compcard--good" delay={90}>
              <h2 className="fa-compcard__title">Con La Cabaña</h2>
              <Chart good />

              <ul className="fa-compcard__list">
                {cabana.map((item) => (
                  <li key={item.id}>
                    <span className="fa-compcard__icon fa-compcard__icon--good" aria-hidden="true">
                      <Check size={12} strokeWidth={3} />
                    </span>
                    {item.text}
                  </li>
                ))}
              </ul>
            </Reveal>
          ) : null}
        </div>
      </div>
    </section>
  );
}
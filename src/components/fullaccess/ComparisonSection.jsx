import React from "react";
import { Check, X } from "lucide-react";
import Reveal from "@/components/fullaccess/Reveal";

const PAIN = [
  "Usas beats genéricos de YouTube y tu sonido se parece al de todos.",
  "Quieres mezclar géneros, pero no sabes cómo hacerlo sin perder tu identidad.",
  "Tu imagen no cuenta lo que cuenta tu música: no tienes una identidad visual editorial.",
  "Creces solo: sin una red de artistas y creadores con quien conectar, tu proyecto no avanza.",
];

const GAIN = [
  "Un sonido propio, producido contigo uno a uno.",
  "Fusión de géneros con criterio, sin perder quién eres.",
  "Identidad artística y visual con dirección editorial.",
  "Una red de artistas y creadores con quien conectar y crecer.",
];

/** Comparativa: de dónde vienes y a dónde vas. */
export default function ComparisonSection() {
  return (
    <section className="fa-comp" id="comparativa">
      <div className="fa-wrap">
        <Reveal variant="title" className="fa-comp__head">
          <h2 className="fa-display fa-comp__title">
            TU TALENTO YA ESTÁ. FALTA <span className="fa-grad">DIRECCIÓN</span>.
          </h2>
        </Reveal>

        <div className="fa-comp__grid">
          <Reveal className="fa-compcard fa-compcard--bad" delay={0}>
            <h3 className="fa-compcard__title">¿TE SUENA?</h3>

            <svg className="fa-chart" viewBox="0 0 220 54" aria-hidden="true" focusable="false">
              <polyline
                className="fa-chart__line fa-chart__line--bad"
                points="2,14 28,26 54,18 80,34 106,24 132,40 158,30 184,46 216,38"
              />
            </svg>

            <ul className="fa-compcard__list">
              {PAIN.map((item) => (
                <li key={item}>
                  <span className="fa-compcard__icon fa-compcard__icon--bad" aria-hidden="true">
                    <X size={12} strokeWidth={3} />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal className="fa-compcard fa-compcard--good" delay={90}>
            <h3 className="fa-compcard__title">CON LA CABAÑA</h3>

            <svg className="fa-chart" viewBox="0 0 220 54" aria-hidden="true" focusable="false">
              <polyline
                className="fa-chart__line fa-chart__line--good"
                points="2,46 28,40 54,42 80,30 106,32 132,20 158,22 184,10 216,4"
              />
            </svg>

            <ul className="fa-compcard__list">
              {GAIN.map((item) => (
                <li key={item}>
                  <span className="fa-compcard__icon fa-compcard__icon--good" aria-hidden="true">
                    <Check size={12} strokeWidth={3} />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
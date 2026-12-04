import React from "react";
import GateCta from "@/components/productor/GateCta";

/** Cierre: el mismo CTA compartido y el pie de la página. */
export default function ClosingSection({ unlocked, pulse, onOpenForm }) {
  return (
    <section className="p-closing" id="cierre">
      <div className="fa-wrap">
        <h2 className="fa-display p-closing__title">Hablemos de tu proyecto.</h2>

        <GateCta unlocked={unlocked} pulse={pulse} onOpenForm={onOpenForm} />

        <div className="p-foot">
          <span>Cabaña Creative · Madrid</span>
          <span>Full Access · Programa de desarrollo artístico</span>
        </div>
      </div>
    </section>
  );
}
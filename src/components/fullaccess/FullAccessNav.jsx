import React from "react";
import CtaButton from "@/components/fullaccess/start/CtaButton";

/** Cabecera: nombre y oficio a la izquierda, botón pequeño a la derecha. */
export default function FullAccessNav({ faded = false, unlocked = false, pulse = false, onClick }) {
  return (
    <header className="fa-nav vsl-nav">
      <a
        href="/start"
        className={`vsl-nav__brand${faded ? " is-faded" : ""}`}
        aria-label="Santiago Weber, productor musical"
      >
        <span className="vsl-nav__name">Santiago Weber</span>
        <span className="vsl-nav__role">productor musical</span>
      </a>

      <CtaButton
        unlocked={unlocked}
        pulse={pulse}
        onClick={onClick}
        size="sm"
        compact
        pill={false}
      />
    </header>
  );
}
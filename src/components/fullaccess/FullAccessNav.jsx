import React from "react";

/** Cabecera mínima de /start: solo la marca, que se apaga con el vídeo. */
export default function FullAccessNav({ hidden = false }) {
  return (
    <header className={`fa-nav${hidden ? " is-hidden" : ""}`}>
      <a href="/start" className="fa-nav__brand" aria-label="La Cabaña">
        <span className="fa-nav__name fa-nav__name--brand">La Cabaña</span>
      </a>
    </header>
  );
}
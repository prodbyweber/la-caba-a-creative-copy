import React from "react";

/** Cabecera de /start: firma manuscrita, que se apaga mientras se ve el vídeo. */
export default function FullAccessNav({ hidden = false }) {
  return (
    <header className={`fa-nav${hidden ? " is-hidden" : ""}`}>
      <a href="/start" className="fa-nav__brand" aria-label="La Cabaña por Santiago Weber">
        <span className="fa-nav__hand">
          <span className="fa-nav__hand-main">La Cabaña</span>
          <span className="fa-nav__hand-x">×</span>
          <span className="fa-nav__hand-sub">Santiago Weber</span>
        </span>
      </a>
    </header>
  );
}
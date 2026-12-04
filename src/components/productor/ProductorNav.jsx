import React from "react";

/**
 * Cabecera de la página: el nombre en lugar del isotipo.
 * Se desvanece mientras el vídeo se está reproduciendo.
 */
export default function ProductorNav({ hidden }) {
  return (
    <header className={`fa-nav p-nav${hidden ? " is-hidden" : ""}`}>
      <a href="/" className="p-nav__brand" aria-label="Santiago Weber, productor musical">
        <span className="p-nav__name">Santiago Weber</span>
        <span className="p-nav__role">productor musical</span>
      </a>
    </header>
  );
}
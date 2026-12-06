import React from "react";

export default function FullAccessNav({ hidden = false }) {
  return (
    <header className={`fa-nav${hidden ? " is-hidden" : ""}`}>
      <a href="/" className="fa-nav__brand" aria-label="Santiago Weber, productor musical">
        <span className="fa-nav__name">Santiago Weber</span>
        <span className="fa-nav__role">productor musical</span>
      </a>
    </header>
  );
}
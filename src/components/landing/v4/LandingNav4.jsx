import React, { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";

/**
 * Cabecera transparente sobre la página: sin barra, solo un degradado suave
 * arriba para que el texto blanco se lea sobre el vídeo.
 */
export default function LandingNav4({ items = [], logo = "", active = "", onNavigate }) {
  const [open, setOpen] = useState(false);
  const links = items.filter((item) => item && item.is_visible !== false && item.label);

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const go = (anchor) => {
    setOpen(false);
    if (onNavigate) onNavigate(anchor);
  };

  return (
    <>
      <header className="l4-nav">
        <div className="l4-nav__inner">
          <button type="button" className="l4-nav__brand" onClick={() => go("top")}>
            {logo ? (
              <img src={logo} alt="Cabaña Creative" />
            ) : (
              <span>Cabaña Creative</span>
            )}
          </button>

          <nav className="l4-nav__links" aria-label="Secciones de la página">
            {links.map((item) => (
              <button
                key={item.anchor || item.label}
                type="button"
                className={`l4-nav__link${active === item.anchor ? " is-active" : ""}`}
                onClick={() => go(item.anchor)}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <button
            type="button"
            className="l4-nav__burger"
            aria-label="Abrir menú"
            aria-expanded={open}
            onClick={() => setOpen(true)}
          >
            <Menu size={20} />
          </button>
        </div>
      </header>

      {open ? (
        <div className="l4-menu" role="dialog" aria-modal="true" aria-label="Menú">
          <button
            type="button"
            className="l4-menu__close"
            aria-label="Cerrar menú"
            onClick={() => setOpen(false)}
          >
            <X size={22} />
          </button>
          <nav className="l4-menu__list">
            {links.map((item) => (
              <button
                key={item.anchor || item.label}
                type="button"
                className={`l4-menu__link${active === item.anchor ? " is-active" : ""}`}
                onClick={() => go(item.anchor)}
              >
                {item.label}
              </button>
            ))}
          </nav>
        </div>
      ) : null}
    </>
  );
}
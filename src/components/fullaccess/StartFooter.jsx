import React from "react";
import { Link } from "react-router-dom";

const LOGO =
  "https://media.base44.com/images/public/6966ddf48947f217e81ea27c/6b7c4002a_Titulo.png";

const LEGAL = [
  { label: "Aviso legal", to: "/aviso-legal" },
  { label: "Privacidad", to: "/politica-de-privacidad" },
  { label: "Cookies", to: "/politica-de-cookies" },
];

/** Pie de la landing: enlaces legales en una línea y el logotipo al final. */
export default function StartFooter() {
  return (
    <footer className="fa-foot" id="site-foot">
      <nav className="fa-foot__legal" aria-label="Información legal">
        {LEGAL.map((item) => (
          <Link key={item.to} to={item.to} className="fa-foot__link">
            {item.label}
          </Link>
        ))}
        <span className="fa-foot__copy">© {new Date().getFullYear()} Cabaña Creative</span>
      </nav>

      <img
        className="fa-foot__logo"
        src={LOGO}
        alt="Cabaña Creative"
        loading="lazy"
        width="120"
        height="30"
      />
    </footer>
  );
}
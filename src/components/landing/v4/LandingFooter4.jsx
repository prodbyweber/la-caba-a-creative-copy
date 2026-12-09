import React from "react";
import { Link } from "react-router-dom";

const LEGAL = [
  { label: "Aviso legal", to: "/aviso-legal" },
  { label: "Privacidad", to: "/politica-de-privacidad" },
  { label: "Cookies", to: "/politica-de-cookies" },
];

/** Pie de la landing: menú, enlaces legales y contacto. */
export default function LandingFooter4({ data, menu = [], onNavigate }) {
  const links = menu.filter((item) => item && item.is_visible !== false && item.label);

  return (
    <footer className="l4-footer">
      <div className="ccl-wrap l4-footer__inner">
        <div className="l4-footer__brand">
          {data.logo_url ? <img src={data.logo_url} alt="Cabaña Creative" loading="lazy" /> : null}
          <p className="l4-footer__note">{data.footer_note}</p>
        </div>

        <nav className="l4-footer__nav" aria-label="Secciones">
          {links.map((item) => (
            <button
              key={item.anchor || item.label}
              type="button"
              className="l4-footer__link"
              onClick={() => onNavigate(item.anchor)}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <ul className="l4-footer__legal">
          {LEGAL.map((item) => (
            <li key={item.to}>
              <Link to={item.to}>{item.label}</Link>
            </li>
          ))}
          {data.contacto_email ? (
            <li>
              <a href={`mailto:${data.contacto_email}`}>{data.contacto_email}</a>
            </li>
          ) : null}
        </ul>

        <p className="l4-footer__copy">
          © {new Date().getFullYear()} Cabaña Creative · Estudio de grabación en Madrid
        </p>
      </div>
    </footer>
  );
}
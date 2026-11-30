import React from "react";
import { Link } from "react-router-dom";
import { LOGO, LOGIN_CTA, PROJECT_CTA } from "./constants";
import { scrollToSection } from "./scrollToSection";
import { useSession } from "@/lib/sessionHome";

export default function Nav3() {
  const { loading, authed, user, home } = useSession();
  const initials = (user?.full_name || user?.email || "C")
    .trim()
    .charAt(0)
    .toUpperCase();

  return (
    <header className="ccl-nav">
      <div className="ccl-nav__inner">
        <a
          href="#top"
          className="ccl-nav__logo"
          aria-label="Cabaña Creative — inicio"
          onClick={(e) => {
            e.preventDefault();
            scrollToSection("top");
          }}
        >
          <img src={LOGO} alt="Cabaña Creative" />
        </a>

        <nav className="ccl-nav__links" aria-label="Navegación principal">
          {!loading && authed ? (
            <Link
              to={home}
              className="ccl-btn ccl-btn--ghost ccl-btn--sm"
              style={{ display: "inline-flex", alignItems: "center", gap: 8 }}
            >
              <span
                aria-hidden="true"
                style={{
                  width: 22,
                  height: 22,
                  borderRadius: 999,
                  background: "#ff5833",
                  color: "#0a0a0b",
                  fontSize: 11,
                  fontWeight: 800,
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {initials}
              </span>
              Mi catálogo
            </Link>
          ) : (
            <Link to={LOGIN_CTA} className="ccl-nav__link">
              Inicia Sesión
            </Link>
          )}
          <Link to={PROJECT_CTA} className="ccl-btn ccl-btn--primary ccl-btn--sm">
            Enviar proyecto
          </Link>
        </nav>
      </div>
    </header>
  );
}
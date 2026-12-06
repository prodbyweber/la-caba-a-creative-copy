import React from "react";
import { ArrowRight, Lock } from "lucide-react";

const LOCKED = "Espera… termina el vídeo";
const OPEN = "Envía tu proyecto";
const LOCKED_SHORT = "Espera…";
const OPEN_SHORT = "Enviar proyecto";

/**
 * Un único botón para toda la página: cabecera, hero, cierre y barra fija.
 * Bloqueado mientras el vídeo corre; al terminar pasa al color de mayor contraste.
 */
export default function CtaButton({
  unlocked,
  pulse = false,
  onClick,
  size = "md",
  compact = false,
  pill = true,
  ariaHidden,
  tabIndex,
  className = "",
}) {
  const label = unlocked
    ? compact
      ? OPEN_SHORT
      : OPEN
    : compact
      ? LOCKED_SHORT
      : LOCKED;

  return (
    <span className={`vsl-ctawrap${className ? ` ${className}` : ""}`}>
      {pill && unlocked ? <span className="vsl-pill">Plazas limitadas</span> : null}
      <button
        type="button"
        className={`vsl-cta vsl-cta--${size}${unlocked ? " is-open" : ""}${
          pulse ? " is-pulse" : ""
        }`}
        aria-disabled={!unlocked}
        aria-hidden={ariaHidden}
        tabIndex={tabIndex}
        onClick={onClick}
      >
        {label}
        {unlocked ? <ArrowRight size={17} /> : <Lock size={14} />}
      </button>
    </span>
  );
}
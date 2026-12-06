import React from "react";
import { ArrowRight, Flame, Lock } from "lucide-react";

export const LOCKED_LABEL = "Espera, termina el vídeo";
export const OPEN_LABEL = "Entrar a La Cabaña";

/**
 * Único botón de envío de la página: cerrado mientras el vídeo no termina y
 * abierto después. Las plazas solo se anuncian cuando ya está abierto.
 */
export default function WaitCta({
  unlocked,
  pulse = false,
  onClick,
  withSpots = true,
  className = "",
}) {
  return (
    <div className={`fa-waitwrap${className ? ` ${className}` : ""}`}>
      <button
        type="button"
        className={`fa-wait${unlocked ? " is-open" : " is-locked"}${
          pulse ? " is-pulse" : ""
        }`}
        aria-disabled={!unlocked}
        onClick={onClick}
      >
        {unlocked ? (
          <>
            <span>{OPEN_LABEL}</span>
            <ArrowRight size={17} aria-hidden="true" />
          </>
        ) : (
          <>
            <Lock size={15} aria-hidden="true" />
            <span>{LOCKED_LABEL}</span>
          </>
        )}
      </button>

      {withSpots ? (
        <p className="fa-plazas">
          <Flame size={12} aria-hidden="true" />
          Plazas limitadas
        </p>
      ) : null}
    </div>
  );
}
import React from "react";
import { ArrowRight, Flame, Lock } from "lucide-react";

export const LOCKED_LABEL = "ESPERA… TERMINA EL VÍDEO";
export const OPEN_LABEL = "ENVIAR MI PROYECTO";

/**
 * Único botón de envío de la página: cerrado mientras el vídeo no termina y
 * abierto después. La pastilla de plazas va siempre debajo.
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
          PLAZAS LIMITADAS
        </p>
      ) : null}
    </div>
  );
}
import React from "react";
import { ArrowRight, Lock } from "lucide-react";

const prefersReduced = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Sube suavemente hasta el vídeo cuando el CTA todavía está bloqueado. */
export function scrollToVideo() {
  const el = document.getElementById("video");
  if (!el) return;
  el.scrollIntoView({
    behavior: prefersReduced() ? "auto" : "smooth",
    block: "start",
  });
}

/**
 * Botón único compartido por el hero y la barra fija:
 * mismo estado de bloqueo, mismo destino y un solo pulso al desbloquearse.
 */
export default function GateCta({ unlocked, pulse, onOpenForm }) {
  return (
    <button
      type="button"
      className={`p-cta${unlocked ? "" : " p-cta--locked"}${pulse ? " is-pulse" : ""}`}
      aria-disabled={!unlocked}
      onClick={unlocked ? onOpenForm : scrollToVideo}
    >
      {unlocked ? (
        <>
          Enviar mi proyecto
          <ArrowRight size={16} />
        </>
      ) : (
        <>
          <Lock size={14} />
          Mira el vídeo para enviar tu proyecto
        </>
      )}
    </button>
  );
}
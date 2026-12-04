import React from "react";
import { ArrowRight, Lock } from "lucide-react";

/** CTA del hero: mismo estado que la pastilla inferior y el cierre. */
export default function UnlockModule({ progress, unlocked, pulse, onOpenForm, onLockedClick }) {
  return (
    <div className="fa-unlockmod">
      <p className="fa-unlockmod__hint">
        {unlocked
          ? "Ya puedes enviar tu proyecto"
          : "Al terminar el vídeo se desbloquea el envío de tu proyecto"}
      </p>

      <div className="fa-progress" aria-hidden="true">
        <span
          className="fa-progress__fill"
          style={{ width: `${Math.min(100, Math.max(0, progress) * 100)}%` }}
        />
      </div>

      <button
        type="button"
        className={`fa-cta${unlocked ? " is-open" : ""}${pulse ? " is-pulse" : ""}`}
        aria-disabled={!unlocked}
        onClick={unlocked ? onOpenForm : onLockedClick}
      >
        Enviar mi proyecto
        {unlocked ? <ArrowRight size={17} /> : <Lock size={15} />}
      </button>
    </div>
  );
}
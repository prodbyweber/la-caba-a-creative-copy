import React from "react";
import { Pencil } from "lucide-react";
import { statusOf } from "./constants";

export default function StepReview({ draft, onEditStep }) {
  const status = statusOf(draft.status);
  const genres = draft.genres || [];

  const Row = ({ label, children, step }) => (
    <div className="flex items-start justify-between gap-4 border-b border-white/[0.06] py-3 last:border-0">
      <div className="min-w-0">
        <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-white/25">{label}</p>
        <div className="mt-1 text-[13px] text-white/80">{children}</div>
      </div>
      <button
        type="button"
        onClick={() => onEditStep(step)}
        className="shrink-0 rounded-lg p-1.5 text-white/30 hover:text-white/70"
        aria-label={`Editar ${label}`}
      >
        <Pencil className="w-3.5 h-3.5" />
      </button>
    </div>
  );

  return (
    <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-4">
      <div className="flex gap-4">
        <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-white/[0.05]">
          {draft.cover_url ? (
            <img src={draft.cover_url} alt="" className="h-full w-full object-cover" />
          ) : (
            <div className="h-full w-full" style={{ background: "linear-gradient(135deg,#ff5833,#2b0a03)" }} />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-base font-semibold text-white">{draft.title || "Sin título"}</p>
          <p className="mt-0.5 truncate text-[12px] text-white/45">{draft.artist || "Artista"}</p>
          <span
            className="mt-2 inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold"
            style={{ background: status.bg, color: status.color }}
          >
            {status.label}
          </span>
        </div>
      </div>

      <div className="mt-3">
        <Row label="Género" step={1}>
          {genres.length ? genres.join(" · ") : <span className="text-white/25">Sin definir</span>}
        </Row>
        <Row label="Mood y estilo" step={2}>
          {[...(draft.moods || []), draft.language].filter(Boolean).join(" · ") || (
            <span className="text-white/25">Sin definir</span>
          )}
        </Row>
        <Row label="Historia" step={4}>
          {draft.story ? <span className="line-clamp-3 text-white/65">{draft.story}</span> : <span className="text-white/25">Sin historia</span>}
        </Row>
        <Row label="Audio" step={5}>
          {draft.audio_file_url ? "Audio cargado" : <span className="text-white/25">Sin audio</span>}
        </Row>
      </div>
    </div>
  );
}
import React from "react";
import ChipGroup from "./ChipGroup";
import { MOODS, INSTRUMENTS, LANGUAGES } from "./constants";

export default function StepMood({ draft, update }) {
  return (
    <div className="space-y-7">
      <ChipGroup
        label="Estado de ánimo"
        options={MOODS}
        value={draft.moods || []}
        multi
        onChange={(next) => update({ moods: next })}
      />
      <ChipGroup
        label="Instrumentación"
        options={INSTRUMENTS}
        value={draft.instrumentation || []}
        multi
        onChange={(next) => update({ instrumentation: next })}
      />
      <ChipGroup
        label="Idioma"
        options={LANGUAGES}
        value={draft.language || ""}
        onChange={(next) => update({ language: next })}
      />
      <div>
        <label className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.16em] text-white/35">
          Referencias y artistas similares
        </label>
        <textarea
          value={draft.references || ""}
          onChange={(e) => update({ references: e.target.value })}
          rows={3}
          placeholder="Ej: Kaytranada, Tainy, Rosalía…"
          className="w-full resize-none rounded-xl bg-white/[0.04] border border-white/[0.08] px-3.5 py-3 text-sm text-white placeholder:text-white/25 outline-none focus:border-[#ff5833]/50"
        />
      </div>
    </div>
  );
}
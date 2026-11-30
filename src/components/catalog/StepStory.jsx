import React from "react";
import { MAX_STORY } from "./constants";

export default function StepStory({ draft, update }) {
  const value = draft.story || "";
  return (
    <div>
      <label className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.16em] text-white/35">
        ¿Qué representa esta canción?
      </label>
      <textarea
        value={value}
        onChange={(e) => update({ story: e.target.value.slice(0, MAX_STORY) })}
        rows={7}
        placeholder="Tema, historia detrás de la canción, intención…"
        className="w-full resize-none rounded-2xl bg-white/[0.04] border border-white/[0.08] px-4 py-3.5 text-sm leading-relaxed text-white placeholder:text-white/25 outline-none focus:border-[#ff5833]/50"
      />
      <p className="mt-2 text-right text-[11px] text-white/25">
        {value.length} / {MAX_STORY}
      </p>
    </div>
  );
}
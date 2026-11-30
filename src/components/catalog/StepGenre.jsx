import React from "react";
import ChipGroup from "./ChipGroup";
import { GENRES } from "./constants";

export default function StepGenre({ draft, update }) {
  const genres = draft.genres || [];
  const primary = draft.primary_genre || genres[0] || "";

  return (
    <div className="space-y-7">
      <ChipGroup
        label="Género musical"
        options={GENRES}
        value={genres}
        multi
        allowOther
        onChange={(next) => {
          const arr = Array.isArray(next) ? next : genres;
          update({ genres: arr, primary_genre: arr.includes(primary) ? primary : arr[0] || "" });
        }}
      />

      {genres.length > 1 && (
        <div>
          <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-white/35">
            Género principal
          </p>
          <div className="flex flex-wrap gap-2">
            {genres.map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => update({ primary_genre: g })}
                className="rounded-full px-3.5 py-2 text-[13px] font-medium"
                style={{
                  background: primary === g ? "#f1efe8" : "rgba(255,255,255,0.05)",
                  color: primary === g ? "#0a0a0b" : "rgba(255,255,255,0.6)",
                }}
              >
                {g}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
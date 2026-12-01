import React from "react";
import { motion } from "framer-motion";
import { Info, Music2 } from "lucide-react";

/** Tarjeta de canción pública: la portada reproduce/pausa, (i) abre la ficha. */
export default function SongCard({ track, index = 0, isCurrent, isPlaying, onPlay, onInfo, showTags }) {
  const playing = isCurrent && isPlaying;
  const tags = showTags
    ? [
        (track.genres && track.genres[0]) || track.genre || "",
        (track.moods && track.moods[0]) || "",
        track.bpm ? `${track.bpm} BPM` : "",
        track.key || "",
      ]
        .filter(Boolean)
        .slice(0, 3)
    : [];

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04, duration: 0.5 }}
      className="group"
    >
      <div
        role="button"
        tabIndex={0}
        onClick={() => onPlay?.(track)}
        onKeyDown={(e) => e.key === "Enter" && onPlay?.(track)}
        className="relative aspect-square w-full cursor-pointer overflow-hidden rounded-2xl"
        style={{ background: "#161616" }}
        aria-label={playing ? "Pausar" : "Reproducir"}
      >
        {track.cover_url ? (
          <img
            src={track.cover_url}
            alt={track.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <Music2 className="h-8 w-8 text-white/10" />
          </div>
        )}

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-black/5" />

        {isCurrent && (
          <span
            className="pointer-events-none absolute inset-0 rounded-2xl"
            style={{
              boxShadow: playing
                ? "inset 0 0 0 2px #ff5833"
                : "inset 0 0 0 2px rgba(255,255,255,0.3)",
            }}
          />
        )}

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            e.preventDefault();
            onInfo?.(track);
          }}
          className="absolute bottom-2 right-2 flex h-8 w-8 items-center justify-center rounded-full transition-transform active:scale-95"
          style={{
            background: "rgba(10,10,11,0.6)",
            backdropFilter: "blur(10px)",
            WebkitBackdropFilter: "blur(10px)",
            border: "1px solid rgba(255,255,255,0.16)",
            boxShadow: "0 10px 28px rgba(0,0,0,0.65)",
          }}
          aria-label="Información de la canción"
        >
          <Info className="h-4 w-4 text-white/90" />
        </button>
      </div>

      <div className="mt-2.5 min-w-0">
        <h3 className="truncate text-sm font-bold leading-tight text-white">{track.title || "Sin título"}</h3>
        <p className="mt-0.5 truncate text-xs text-[#a0a0a0]">
          {track.display_artist || "Cabaña Creative"}
        </p>
        {tags.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-white/[0.08] bg-white/[0.06] px-1.5 py-[2px] text-[9px] font-medium leading-tight text-white/50"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}
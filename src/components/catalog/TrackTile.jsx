import React from "react";
import { Play, Pause } from "lucide-react";
import { statusOf } from "./constants";

/** Tarjeta de canción: portada cuadrada, título, artista, estado y play. */
export default function TrackTile({ track, isCurrent, isPlaying, onPlay, onOpen }) {
  const status = statusOf(track.status);

  return (
    <div className="group">
      <div
        role="button"
        tabIndex={0}
        onClick={() => onOpen?.(track)}
        onKeyDown={(e) => e.key === "Enter" && onOpen?.(track)}
        className="relative block w-full aspect-square overflow-hidden rounded-xl bg-white/[0.05] cursor-pointer"
      >
        {track.cover_url ? (
          <img src={track.cover_url} alt={track.title} className="h-full w-full object-cover" loading="lazy" />
        ) : (
          <div className="h-full w-full" style={{ background: "linear-gradient(140deg,#1c1c1e,#0a0a0b)" }} />
        )}
        <span
          onClick={(e) => {
            e.stopPropagation();
            onPlay?.(track);
          }}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === "Enter" && (e.stopPropagation(), onPlay?.(track))}
          className="absolute bottom-2 right-2 flex h-9 w-9 items-center justify-center rounded-full bg-black/55 backdrop-blur-md transition-transform active:scale-95"
          aria-label={isCurrent && isPlaying ? "Pausar" : "Reproducir"}
        >
          {isCurrent && isPlaying ? (
            <Pause className="h-4 w-4 text-white" fill="currentColor" />
          ) : (
            <Play className="h-4 w-4 text-white" fill="currentColor" />
          )}
        </span>
      </div>

      <div className="mt-2 min-w-0">
        <p className="truncate text-[13px] font-medium text-white">{track.title || "Sin título"}</p>
        <p className="mt-0.5 truncate text-[11px] text-white/35">{track.display_artist || "—"}</p>
        <span
          className="mt-1.5 inline-block rounded-full px-1.5 py-0.5 text-[9px] font-semibold"
          style={{ background: status.bg, color: status.color }}
        >
          {status.label}
        </span>
      </div>
    </div>
  );
}
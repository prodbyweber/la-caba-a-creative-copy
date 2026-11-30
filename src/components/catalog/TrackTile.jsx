import React from "react";
import { Info, Download } from "lucide-react";
import { statusOf } from "./constants";

/**
 * Tarjeta de canción del catálogo.
 * - Toda la portada reproduce/pausa.
 * - Icono de descarga arriba a la derecha.
 * - Icono de información (i) abajo a la derecha con sombra cinematográfica.
 */
export default function TrackTile({ track, isCurrent, isPlaying, onPlay, onInfo, onDownload }) {
  const status = statusOf(track.status);
  const playing = isCurrent && isPlaying;

  const stop = (e) => {
    e.stopPropagation();
    e.preventDefault();
  };

  return (
    <div className="group">
      <div
        role="button"
        tabIndex={0}
        onClick={() => onPlay?.(track)}
        onKeyDown={(e) => e.key === "Enter" && onPlay?.(track)}
        className="relative block aspect-square w-full cursor-pointer overflow-hidden rounded-xl bg-white/[0.05]"
        aria-label={playing ? "Pausar" : "Reproducir"}
      >
        {track.cover_url ? (
          <img
            src={track.cover_url}
            alt={track.title}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
            loading="lazy"
          />
        ) : (
          <div className="h-full w-full" style={{ background: "linear-gradient(140deg,#1c1c1e,#0a0a0b)" }} />
        )}

        {/* Estado "sonando": anillo tenue + degradado inferior */}
        {isCurrent && (
          <>
            <span
              className="pointer-events-none absolute inset-0 rounded-xl"
              style={{
                boxShadow: playing
                  ? "inset 0 0 0 1.5px rgba(255,88,51,0.85)"
                  : "inset 0 0 0 1.5px rgba(255,255,255,0.28)",
              }}
            />
            <span className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/75 to-transparent" />
            <span className="pointer-events-none absolute bottom-2.5 left-2.5 flex items-end gap-[3px]">
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  className="w-[2.5px] rounded-full bg-white"
                  style={{
                    height: playing ? `${6 + i * 3}px` : "4px",
                    opacity: playing ? 0.9 : 0.35,
                    animation: playing ? `trackTileBar 900ms ease-in-out ${i * 140}ms infinite alternate` : "none",
                  }}
                />
              ))}
            </span>
          </>
        )}

        {/* Descargar */}
        <button
          type="button"
          onClick={(e) => {
            stop(e);
            onDownload?.(track);
          }}
          className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full transition-transform active:scale-95"
          style={{
            background: "rgba(10,10,11,0.55)",
            backdropFilter: "blur(8px)",
            WebkitBackdropFilter: "blur(8px)",
            border: "1px solid rgba(255,255,255,0.12)",
            boxShadow: "0 6px 18px rgba(0,0,0,0.45)",
          }}
          aria-label="Descargar canción"
          title="Descargar"
        >
          <Download className="h-3.5 w-3.5 text-white/85" />
        </button>

        {/* Información */}
        <button
          type="button"
          onClick={(e) => {
            stop(e);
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
          title="Información"
        >
          <Info className="h-4 w-4 text-white/90" />
        </button>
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

      <style>{`
        @keyframes trackTileBar {
          from { transform: scaleY(0.5); }
          to { transform: scaleY(1.6); }
        }
      `}</style>
    </div>
  );
}
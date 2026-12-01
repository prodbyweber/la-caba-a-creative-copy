import React, { useState } from "react";
import { motion } from "framer-motion";
import { Activity, Info } from "lucide-react";
import { useBeatPlayer } from "@/hooks/useBeatPlayer";
import { getCoverForBeat } from "@/lib/beatsUtils";
import { BEATS_BRAND } from "@/lib/beatsTheme";
import { preloadBeatAudio } from "@/lib/beatPreload";

// Tarjeta de beat — una única superficie interactiva.
// Toda la portada reproduce/pausa; el icono (i) abre la ficha cinematográfica.
export default function BeatCard({
  beat,
  index,
  user,
  liked,
  saved,
  onLike,
  onSave,
  onDownload,
  onBuy,
  onPlay,
  onOpen,
  listBeats,
  showTags,
}) {
  const { playingTrack, isPlaying } = useBeatPlayer();
  const [imgError, setImgError] = useState(false);
  const cover = imgError ? null : getCoverForBeat(beat);
  const genre = (beat.genres && beat.genres[0]) || "";
  const active = playingTrack?.beat_id === beat.id;
  const tags = showTags
    ? [
        genre,
        (beat.moods && beat.moods[0]) || "",
        beat.bpm ? `${beat.bpm} BPM` : "",
        beat.key || beat.scale || "",
      ]
        .filter(Boolean)
        .slice(0, 3)
    : [];

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: (index || 0) * 0.04, duration: 0.5 }}
      className="group"
      onMouseEnter={() => preloadBeatAudio(beat.preview_mp3_url)}
      onTouchStart={() => preloadBeatAudio(beat.preview_mp3_url)}
    >
      <div
        role="button"
        tabIndex={0}
        onClick={() => onPlay?.(beat, listBeats)}
        onKeyDown={(e) => e.key === "Enter" && onPlay?.(beat, listBeats)}
        className="block w-full cursor-pointer text-left"
        aria-label={active && isPlaying ? "Pausar" : "Reproducir"}
      >
        <div
          className="relative aspect-square rounded-2xl overflow-hidden mb-2.5 transition-transform duration-300 group-hover:scale-[1.02]"
          style={{ background: "#161616" }}
        >
          {cover ? (
            <img
              src={cover}
              alt={beat.title}
              loading="lazy"
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              onError={() => setImgError(true)}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <Activity className="w-8 h-8 text-white/10" />
            </div>
          )}

          {/* Gradiente cinematográfico */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-black/5 pointer-events-none" />

          {/* Anillo de estado activo */}
          {active && (
            <div
              className="absolute inset-0 rounded-2xl pointer-events-none"
              style={{ border: `2px solid ${BEATS_BRAND.orange}` }}
            />
          )}

          {/* Información */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              e.preventDefault();
              onOpen?.(beat);
            }}
            className="absolute bottom-2 right-2 flex h-8 w-8 items-center justify-center rounded-full transition-transform active:scale-95"
            style={{
              background: "rgba(10,10,11,0.6)",
              backdropFilter: "blur(10px)",
              WebkitBackdropFilter: "blur(10px)",
              border: "1px solid rgba(255,255,255,0.16)",
              boxShadow: "0 10px 28px rgba(0,0,0,0.65)",
            }}
            aria-label="Información del beat"
            title="Información"
          >
            <Info className="h-4 w-4 text-white/90" />
          </button>
        </div>

        {/* Título + productor */}
        <div className="min-w-0">
          <h3 className="text-sm font-bold text-white truncate leading-tight group-hover:text-white/90 transition-colors">
            {beat.title}
          </h3>
          <p className="text-xs text-[#a0a0a0] mt-0.5 truncate">{beat.producer || "Cabaña"}</p>
        </div>

        {/* Etiquetas: género, mood, BPM / tonalidad */}
        {showTags ? (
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
        ) : (
          <div className="flex items-center gap-2 mt-1.5">
            {genre && (
              <span className="text-[9px] font-bold tracking-wider uppercase" style={{ color: BEATS_BRAND.red }}>
                {genre}
              </span>
            )}
            {beat.bpm && <span className="text-[10px] text-[#707070] font-medium">{beat.bpm} BPM</span>}
            {(beat.scale || beat.key) && (
              <span className="text-[10px] text-[#707070] font-medium">{beat.scale || beat.key}</span>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
}
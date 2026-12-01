import React from "react";
import BeatCard from "@/components/beats/BeatCard";
import SongCard from "@/components/explorar/SongCard";

/**
 * Fila editorial de Explorar: separador cinematográfico, titular y carrusel
 * horizontal con el mismo formato de tarjeta y animación que la página /beats.
 */
export default function MediaRow({
  title,
  eyebrow,
  count,
  items = [],
  playingTrack,
  isPlaying,
  onPlayBeat,
  onPlaySong,
  onOpenBeat,
  onOpenSong,
}) {
  if (items.length === 0) return null;

  const rowBeats = items.filter((i) => i.kind === "beat").map((i) => i.data);
  const rowSongs = items.filter((i) => i.kind === "song").map((i) => i.data);

  return (
    <section className="mt-12 first:mt-0">
      {/* Separador editorial */}
      <div
        className="h-px w-full"
        style={{
          background:
            "linear-gradient(90deg, rgba(255,255,255,0.14), rgba(255,255,255,0.03) 55%, rgba(255,255,255,0))",
        }}
      />

      <div className="mt-6 flex items-end justify-between gap-4">
        <div className="min-w-0">
          {eyebrow && (
            <p
              className="text-[10px] font-bold uppercase text-white/30"
              style={{ letterSpacing: "0.3em" }}
            >
              {eyebrow}
            </p>
          )}
          <h2
            className="mt-2 truncate text-2xl font-black text-white sm:text-3xl"
            style={{ letterSpacing: "-0.03em" }}
          >
            {title}
          </h2>
        </div>
        <span className="hidden flex-shrink-0 text-[11px] font-medium text-white/20 sm:block">
          {count} temas
        </span>
      </div>

      <div
        className="-mx-4 mt-4 flex gap-4 overflow-x-auto px-4 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:-mx-10 sm:px-10"
        style={{ scrollSnapType: "x mandatory" }}
      >
        {items.map((entry, i) => (
          <div
            key={`${entry.kind}-${entry.id}`}
            className="w-[44%] flex-shrink-0 sm:w-[27%] lg:w-[18.5%] xl:w-[15.5%]"
            style={{ scrollSnapAlign: "start" }}
          >
            {entry.kind === "beat" ? (
              <BeatCard
                beat={entry.data}
                index={i}
                showTags
                onPlay={onPlayBeat}
                onOpen={onOpenBeat}
                listBeats={rowBeats}
              />
            ) : (
              <SongCard
                track={entry.data}
                index={i}
                showTags
                isCurrent={playingTrack?.id === entry.data.id}
                isPlaying={isPlaying}
                onPlay={(track) => onPlaySong?.(track, rowSongs)}
                onInfo={onOpenSong}
              />
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
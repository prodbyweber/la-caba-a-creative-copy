import React from "react";
import { motion } from "framer-motion";
import { Info, Music2 } from "lucide-react";
import { useGlobalAudio } from "@/context/GlobalAudioContext";

/** Carrusel horizontal de artistas de la casa con canción reproducible. */
export default function ArtistsRail({ artists = [], tracks = [], onOpenArtist }) {
  const { playQueue, playingTrack, isPlaying, pauseTrack, resumeTrack } = useGlobalAudio();

  const list = artists.filter((a) => a.stageName).slice(0, 14);
  const trackFor = (a) => tracks.find((t) => t.artist_id === a.id) || null;
  const queue = list.map(trackFor).filter(Boolean);

  const handlePlay = (artist) => {
    const track = trackFor(artist);
    if (!track) {
      onOpenArtist?.(artist);
      return;
    }
    if (playingTrack?.id === track.id) {
      if (isPlaying) pauseTrack();
      else resumeTrack();
      return;
    }
    playQueue(queue, Math.max(0, queue.findIndex((t) => t.id === track.id)));
  };

  if (list.length === 0) return null;

  return (
    <div
      className="flex gap-3 overflow-x-auto pb-2"
      style={{ scrollbarWidth: "none", scrollSnapType: "x mandatory" }}
    >
      {list.map((artist, i) => {
        const track = trackFor(artist);
        const active = track && playingTrack?.id === track.id;
        return (
          <motion.div
            key={artist.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.04, duration: 0.5 }}
            role="button"
            tabIndex={0}
            onClick={() => handlePlay(artist)}
            onKeyDown={(e) => e.key === "Enter" && handlePlay(artist)}
            className="group relative h-44 w-[78vw] max-w-[420px] shrink-0 cursor-pointer overflow-hidden rounded-2xl sm:h-52"
            style={{ background: "#161616", scrollSnapAlign: "start" }}
          >
            {artist.avatar_url ? (
              <img
                src={artist.avatar_url}
                alt={artist.stageName}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center">
                <Music2 className="h-8 w-8 text-white/10" />
              </div>
            )}

            <div
              className="pointer-events-none absolute inset-0"
              style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.1) 0%, rgba(0,0,0,0.15) 45%, rgba(0,0,0,0.88) 100%)" }}
            />

            {active && (
              <span
                className="pointer-events-none absolute inset-0 rounded-2xl"
                style={{ boxShadow: isPlaying ? "inset 0 0 0 2px #ff5833" : "inset 0 0 0 2px rgba(255,255,255,0.3)" }}
              />
            )}

            <div className="absolute inset-x-0 bottom-0 p-4">
              <p className="truncate text-[19px] font-black leading-tight text-white" style={{ letterSpacing: "-0.02em" }}>
                {artist.stageName}
              </p>
              <p className="mt-1 truncate text-[11.5px] text-white/60">
                {track ? track.title : "Ver perfil"}
              </p>
            </div>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                e.preventDefault();
                onOpenArtist?.(artist);
              }}
              className="absolute bottom-3 right-3 flex h-8 w-8 items-center justify-center rounded-full transition-transform active:scale-95"
              style={{
                background: "rgba(10,10,11,0.6)",
                backdropFilter: "blur(10px)",
                WebkitBackdropFilter: "blur(10px)",
                border: "1px solid rgba(255,255,255,0.16)",
                boxShadow: "0 10px 28px rgba(0,0,0,0.65)",
              }}
              aria-label="Información del artista"
            >
              <Info className="h-4 w-4 text-white/90" />
            </button>
          </motion.div>
        );
      })}
    </div>
  );
}
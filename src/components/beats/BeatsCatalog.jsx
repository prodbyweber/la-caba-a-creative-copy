import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AnimatePresence } from "framer-motion";
import { base44 } from "@/api/base44Client";
import BeatCard from "./BeatCard";
import BeatExpandedPanel from "./BeatExpandedPanel";
import { useBeatPlayer } from "@/hooks/useBeatPlayer";

/**
 * Rejilla de beats con el diseño de la página /beats.
 * Se reutiliza en el catálogo del artista y en Explorar.
 */
export default function BeatsCatalog({
  title = "Beats",
  subtitle,
  limit,
  className = "",
  columns = "grid-cols-2 sm:grid-cols-3 lg:grid-cols-5",
}) {
  const { toggle, playingTrack, isPlaying } = useBeatPlayer();
  const [openBeat, setOpenBeat] = useState(null);

  const { data: beats = [] } = useQuery({
    queryKey: ["beats-public"],
    queryFn: async () => {
      const all = await base44.entities.Beat.filter({ status: "Publicado" });
      return all.filter((b) => !b.archived);
    },
  });

  const list = limit ? beats.slice(0, limit) : beats;
  if (list.length === 0) return null;

  return (
    <section className={className}>
      <h2 className="text-2xl sm:text-3xl font-black text-white mb-1" style={{ letterSpacing: "-0.03em" }}>
        {title}
      </h2>
      {subtitle && <p className="text-sm text-[#a0a0a0] mb-5">{subtitle}</p>}

      <div className={`grid ${columns} gap-4`}>
        {list.map((beat, i) => (
          <BeatCard
            key={beat.id}
            beat={beat}
            index={i}
            onPlay={toggle}
            onOpen={setOpenBeat}
            listBeats={list}
          />
        ))}
      </div>

      <AnimatePresence>
        {openBeat && (
          <BeatExpandedPanel
            beat={openBeat}
            onClose={() => setOpenBeat(null)}
            active={playingTrack?.beat_id === openBeat.id}
            isPlaying={isPlaying}
            onPlay={() => toggle(openBeat, list)}
          />
        )}
      </AnimatePresence>
    </section>
  );
}
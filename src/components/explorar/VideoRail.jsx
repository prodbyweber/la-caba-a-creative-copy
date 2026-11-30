import React from "react";
import { motion } from "framer-motion";
import { Play } from "lucide-react";
import { useExplorar } from "@/context/ExplorarContext.jsx";

function getYoutubeId(url) {
  if (!url) return null;
  const match = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|v\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
  return match ? match[1] : null;
}

/** Fila horizontal de vídeos del catálogo editorial. */
export default function VideoRail({ items = [], currentUser, allItems = [] }) {
  const explorar = useExplorar();
  if (items.length === 0) return null;

  const open = (item) => {
    const ytId = getYoutubeId(item.youtube_url || item.youtube_music_url);
    if (ytId) explorar?.openYtModal(ytId, item.title, item.youtube_url || item.youtube_music_url);
    else explorar?.openCreditsModal(item, currentUser, allItems);
  };

  return (
    <div
      className="flex gap-3 overflow-x-auto pb-2"
      style={{ scrollbarWidth: "none", scrollSnapType: "x mandatory" }}
    >
      {items.map((item, i) => (
        <motion.div
          key={item.id}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.04, duration: 0.5 }}
          role="button"
          tabIndex={0}
          onClick={() => open(item)}
          onKeyDown={(e) => e.key === "Enter" && open(item)}
          className="group relative aspect-video w-[80vw] max-w-[420px] shrink-0 cursor-pointer overflow-hidden rounded-2xl sm:w-[360px]"
          style={{ background: "#161616", scrollSnapAlign: "start" }}
        >
          {item.thumbnail_url ? (
            <img
              src={item.thumbnail_url}
              alt={item.title}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
          ) : (
            <div className="h-full w-full" style={{ background: "linear-gradient(140deg,#1c1c1e,#0a0a0b)" }} />
          )}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-4">
            <p className="truncate text-[14px] font-bold text-white">{item.title}</p>
            {item.subtitle && <p className="mt-0.5 truncate text-[11px] text-white/55">{item.subtitle}</p>}
          </div>
          <span
            className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full"
            style={{ background: "rgba(10,10,11,0.55)", border: "1px solid rgba(255,255,255,0.16)", backdropFilter: "blur(8px)" }}
          >
            <Play className="ml-0.5 h-3.5 w-3.5 text-white" fill="currentColor" />
          </span>
        </motion.div>
      ))}
    </div>
  );
}
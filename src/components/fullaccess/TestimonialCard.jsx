import React, { useState } from "react";
import { Play } from "lucide-react";
import useVimeoThumb from "@/hooks/useVimeoThumb";
import { parseVideoSource } from "@/lib/videoEmbed";
import TestimonialModal from "@/components/fullaccess/TestimonialModal";

/** Tarjeta cinemática vertical: portada con play que abre el vídeo en grande. */
export default function TestimonialCard({ item }) {
  const [open, setOpen] = useState(false);
  const source = parseVideoSource(item.video_url);
  const vimeoForThumb = !item.cover_url && source?.kind === "vimeo" ? item.video_url : "";
  const { poster } = useVimeoThumb(
    vimeoForThumb,
    item.cover_url || source?.thumb || "",
    "640x1136"
  );

  if (!source) return null;

  return (
    <article className="fa-tcard">
      <button
        type="button"
        className="fa-tcard__cover"
        onClick={() => setOpen(true)}
        aria-label={
          item.name ? `Reproducir el testimonio de ${item.name}` : "Reproducir testimonio"
        }
      >
        {poster ? (
          <img
            src={poster}
            alt={item.name ? `Testimonio de ${item.name}` : ""}
            loading="lazy"
          />
        ) : null}
        <span className="fa-tcard__veil" aria-hidden="true" />
        <span className="fa-glass fa-tcard__play" aria-hidden="true">
          <Play size={20} fill="currentColor" strokeWidth={0} />
        </span>
      </button>

      {open ? <TestimonialModal item={item} onClose={() => setOpen(false)} /> : null}
    </article>
  );
}
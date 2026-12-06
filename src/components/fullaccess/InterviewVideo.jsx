import React from "react";
import { Play } from "lucide-react";
import useVimeoThumb from "@/hooks/useVimeoThumb";
import useInlinePlayer from "@/hooks/useInlinePlayer";
import { parseVideoSource } from "@/lib/videoEmbed";

/** Entrevista en 16:9 sin controles: portada con play y reproducción en línea. */
export default function InterviewVideo({ videoUrl, coverUrl, title }) {
  const source = parseVideoSource(videoUrl);
  const vimeoForThumb = !coverUrl && source?.kind === "vimeo" ? videoUrl : "";
  const { poster } = useVimeoThumb(vimeoForThumb, coverUrl || source?.thumb || "");
  const {
    mounted,
    engaged,
    playing,
    interactive,
    containerRef,
    iframeRef,
    embedUrl,
    play,
    pause,
    reloadKey,
    handleIframeLoad,
  } = useInlinePlayer(videoUrl);

  if (!source) return null;

  return (
    <div className="fa-interview" ref={containerRef}>
      {mounted ? (
        <iframe
          key={reloadKey}
          ref={iframeRef}
          src={embedUrl}
          onLoad={handleIframeLoad}
          title={title || "Entrevista"}
          allow="autoplay; fullscreen; picture-in-picture; clipboard-write; encrypted-media"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
        />
      ) : null}

      {engaged ? (
        !interactive ? null : playing ? (
          <button type="button" className="fa-interview__tap" onClick={pause} aria-label="Pausar el vídeo" />
        ) : (
          <button type="button" className="fa-interview__resume" onClick={play} aria-label="Reanudar el vídeo">
            <span className="fa-glass fa-interview__play" aria-hidden="true">
              <Play size={24} fill="currentColor" strokeWidth={0} />
            </span>
          </button>
        )
      ) : (
        <button
          type="button"
          className="fa-interview__cover"
          onClick={play}
          aria-label={title ? `Reproducir la entrevista ${title}` : "Reproducir la entrevista"}
        >
          {poster ? <img src={poster} alt={title ? `Entrevista ${title}` : ""} loading="lazy" /> : null}
          <span className="fa-interview__veil" aria-hidden="true" />
          <span className="fa-glass fa-interview__play" aria-hidden="true">
            <Play size={24} fill="currentColor" strokeWidth={0} />
          </span>
        </button>
      )}
    </div>
  );
}
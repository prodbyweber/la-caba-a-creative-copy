import React from "react";
import { Play } from "lucide-react";
import useVimeoThumb from "@/hooks/useVimeoThumb";
import useInlinePlayer from "@/hooks/useInlinePlayer";
import { parseVideoSource } from "@/lib/videoEmbed";

/** Podcast: portada cinematográfica con play y vídeo 16:9 sin controles. */
export default function PodcastSection({ podcast }) {
  const source = parseVideoSource(podcast.video_url);
  const vimeoForThumb = !podcast.cover_url && source?.kind === "vimeo" ? podcast.video_url : "";
  const { poster } = useVimeoThumb(vimeoForThumb, podcast.cover_url || source?.thumb || "");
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
  } = useInlinePlayer(podcast.video_url);

  if (podcast.is_visible === false || !source) return null;

  return (
    <section className="fa-block fa-podcast" id="podcast">
      <div className="fa-wrap">
        <div className="fa-podcast__head">
          <h3 className="fa-display fa-h3">{podcast.title}</h3>
          {podcast.description ? <p className="fa-lead">{podcast.description}</p> : null}
        </div>

        <div className="fa-podcast__player" ref={containerRef}>
          {mounted ? (
            <iframe
              key={reloadKey}
              ref={iframeRef}
              src={embedUrl}
              onLoad={handleIframeLoad}
              title={podcast.title}
              allow="autoplay; fullscreen; picture-in-picture; clipboard-write; encrypted-media"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
            />
          ) : null}

          {engaged ? (
            !interactive ? null : playing ? (
              <button
                type="button"
                className="fa-podcast__tap"
                onClick={pause}
                aria-label="Pausar el vídeo"
              />
            ) : (
              <button
                type="button"
                className="fa-podcast__resume"
                onClick={play}
                aria-label="Reanudar el vídeo"
              >
                <span className="fa-glass fa-podcast__play" aria-hidden="true">
                  <Play size={26} fill="currentColor" strokeWidth={0} />
                </span>
              </button>
            )
          ) : (
            <button
              type="button"
              className="fa-podcast__cover"
              onClick={play}
              aria-label={`Reproducir el vídeo del podcast ${podcast.title || ""}`.trim()}
            >
              {poster ? (
                <img
                  src={poster}
                  alt={podcast.title ? `Vídeo del podcast ${podcast.title}` : ""}
                  loading="lazy"
                />
              ) : null}
              <span className="fa-podcast__veil" aria-hidden="true" />
              <span className="fa-glass fa-podcast__play" aria-hidden="true">
                <Play size={26} fill="currentColor" strokeWidth={0} />
              </span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
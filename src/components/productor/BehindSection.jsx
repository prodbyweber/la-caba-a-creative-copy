import React from "react";
import { Play } from "lucide-react";
import useInlinePlayer from "@/hooks/useInlinePlayer";
import useVimeoThumb from "@/hooks/useVimeoThumb";
import { parseVideoSource } from "@/lib/videoEmbed";

const BIO =
  "Cada canción es como una película. Soy Santiago Weber, productor musical, compositor y artista radicado en Madrid. Trabajo el storytelling, el songwriting, la dirección creativa. Mi especialidad es la música urbana y la fusión de géneros: afrobeat, pop, trap, R&B, house y reggaetón. Acompaño a cada artista desde la primera idea hasta el lanzamiento.";

function PodcastPlayer({ url, cover }) {
  const source = parseVideoSource(url);
  const vimeoForThumb = !cover && source?.kind === "vimeo" ? url : "";
  const { poster } = useVimeoThumb(vimeoForThumb, cover || source?.thumb || "");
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
  } = useInlinePlayer(url);

  if (!source) return null;

  return (
    <div className="p-podcast__player" ref={containerRef}>
      {mounted ? (
        <iframe
          key={reloadKey}
          ref={iframeRef}
          src={embedUrl}
          onLoad={handleIframeLoad}
          title="Poco se habla! con Xuso Jones y Briten"
          allow="autoplay; fullscreen; picture-in-picture; clipboard-write; encrypted-media"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
        />
      ) : null}

      {engaged ? (
        !interactive ? null : playing ? (
          <button
            type="button"
            className="p-podcast__tap"
            onClick={pause}
            aria-label="Pausar el vídeo"
          />
        ) : (
          <button
            type="button"
            className="p-podcast__tap"
            onClick={play}
            aria-label="Reanudar el vídeo"
          >
            <span className="fa-glass p-podcast__play" aria-hidden="true">
              <Play size={22} fill="currentColor" strokeWidth={0} />
            </span>
          </button>
        )
      ) : (
        <button
          type="button"
          className="p-podcast__cover"
          onClick={play}
          aria-label="Reproducir la conversación"
        >
          {poster ? (
            <img src={poster} alt="Poco se habla!, con Xuso Jones y Briten" loading="lazy" />
          ) : null}
          <span className="fa-glass p-podcast__play" aria-hidden="true">
            <Play size={22} fill="currentColor" strokeWidth={0} />
          </span>
        </button>
      )}
    </div>
  );
}

/** Quién está detrás: bio en primera persona y podcast, sin bloque colapsable. */
export default function BehindSection({ podcast }) {
  return (
    <section className="p-behind" id="detras">
      <div className="fa-wrap">
        <div className="p-behind__grid">
          <div>
            <span className="fa-eyebrow">Quién está detrás</span>
            <h2 className="fa-display p-h2">Santiago Weber</h2>
            <p className="p-behind__bio">{BIO}</p>
          </div>

          <div>
            <span className="fa-eyebrow">Poco se habla!</span>
            <h3 className="p-podcast__title">Mi historia, en una conversación</h3>
            <p className="p-podcast__text">
              Mi historia como productor y artista, en una conversación con Xuso Jones y Briten.
            </p>
            <PodcastPlayer url={podcast?.video_url} cover={podcast?.cover_url} />
          </div>
        </div>
      </div>
    </section>
  );
}
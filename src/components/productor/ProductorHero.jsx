import React, { useEffect, useRef, useState } from "react";
import { Loader2, Maximize2, Minimize2, Play } from "lucide-react";
import GateCta from "@/components/productor/GateCta";
import useProductorVsl from "@/components/productor/useProductorVsl";
import useVimeoThumb from "@/hooks/useVimeoThumb";
import { vimeoEmbedUrl } from "@/lib/fullAccess";

const EMBED = {
  autoplay: "0",
  controls: "0",
  title: "0",
  byline: "0",
  portrait: "0",
  speed: "0",
  pip: "0",
  keyboard: "0",
  dnt: "1",
  playsinline: "1",
  muted: "0",
  like: "0",
  share: "0",
  watch_later: "0",
  badge: "0",
  logo: "0",
  outro: "0",
  cards: "0",
  cc: "0",
  chapters: "0",
  transparent: "0",
};

const reducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Hero de /productor-musical-madrid: la estructura del hero de /start
 * pero con una única pieza visual, la previsualización del vídeo.
 */
export default function ProductorHero({
  settings,
  unlocked,
  pulse,
  onUnlock,
  onOpenForm,
  onPlayingChange,
  title,
  subtitle,
}) {
  const previewRef = useRef(null);
  const [previewFailed, setPreviewFailed] = useState(false);
  const [viewport, setViewport] = useState(0);

  const { ratio, ratioValue } = useVimeoThumb(settings.vimeo_url, "");
  const {
    wrapperRef,
    iframeRef,
    started,
    playing,
    loading,
    progress,
    immersive,
    isFullscreen,
    activate,
    togglePlay,
    toggleFullscreen,
  } = useProductorVsl({ settings, unlocked, onUnlock });

  useEffect(() => {
    onPlayingChange(playing);
  }, [playing, onPlayingChange]);

  useEffect(() => {
    const sync = () => setViewport(document.documentElement.clientWidth);
    sync();
    window.addEventListener("resize", sync);
    window.addEventListener("orientationchange", sync);
    return () => {
      window.removeEventListener("resize", sync);
      window.removeEventListener("orientationchange", sync);
    };
  }, []);

  const previewUrl = settings.preview_video_url || "";
  const showPreview = Boolean(previewUrl) && !previewFailed && !reducedMotion();
  const videoHeight = viewport && ratioValue ? `${Math.round(viewport / ratioValue)}px` : "56.25vw";

  useEffect(() => {
    const el = previewRef.current;
    if (!el) return undefined;
    if (started || !showPreview) {
      el.pause();
      return undefined;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) el.play().catch(() => {});
        else el.pause();
      },
      { threshold: 0.15 }
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      el.pause();
    };
  }, [started, showPreview]);

  return (
    <section className="fa-hero">
      <div
        className={`fa-cover${started ? " is-playing" : ""}`}
        style={{ "--vsl-ratio": ratio, "--video-h": videoHeight }}
        onContextMenu={(event) => event.preventDefault()}
      >
        <div
          ref={wrapperRef}
          className={`fa-cover__frame${immersive ? " is-immersive" : ""}`}
        >
          <iframe
            ref={iframeRef}
            className="fa-cover__vsl"
            src={vimeoEmbedUrl(settings.vimeo_url, EMBED)}
            title="Santiago Weber, productor musical en Madrid"
            allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
          />

          {started ? (
            <>
              <button
                type="button"
                className="fa-cover__tap"
                onClick={togglePlay}
                aria-label={playing ? "Pausar el vídeo" : "Reproducir el vídeo"}
              />

              {!playing ? (
                <button
                  type="button"
                  className="fa-glass fa-cover__play"
                  onClick={togglePlay}
                  aria-label="Reproducir el vídeo"
                >
                  <Play size={26} fill="currentColor" strokeWidth={0} />
                </button>
              ) : null}

              <div className="fa-cover__tools">
                <button
                  type="button"
                  className="fa-glass fa-glass--sm"
                  onClick={toggleFullscreen}
                  aria-label={isFullscreen ? "Salir de pantalla completa" : "Pantalla completa"}
                >
                  {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
                </button>
              </div>
            </>
          ) : null}
        </div>

        <div className={`fa-cover__media${started ? " is-hidden" : ""}`} aria-hidden={started}>
          {showPreview ? (
            <video
              ref={previewRef}
              src={previewUrl}
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
              onError={() => setPreviewFailed(true)}
            />
          ) : null}
          <span className="fa-cover__vignette" aria-hidden="true" />
        </div>

        <div className={`fa-cover__content${started ? " is-hidden" : ""}`}>
          <div className="fa-wrap">
            <div className="fa-cover__text">
              <h1 className="fa-display fa-cover__title">{title}</h1>
              <p className="fa-cover__line">{subtitle}</p>
            </div>
          </div>
        </div>

        {!started ? (
          <button
            type="button"
            className="fa-glass fa-cover__play"
            onClick={activate}
            aria-label="Reproducir el vídeo"
          >
            {loading ? (
              <Loader2 className="fa-spin" size={26} />
            ) : (
              <Play size={28} fill="currentColor" strokeWidth={0} />
            )}
          </button>
        ) : null}
      </div>

      <div className="p-unlock">
        <div className="p-unlock__inner">
          <div
            className="p-unlock__bar"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(Math.min(1, progress) * 100)}
            aria-label="Progreso del vídeo"
          >
            <span
              className="p-unlock__fill"
              style={{ width: `${Math.min(100, Math.max(0, progress) * 100)}%` }}
            />
          </div>

          <GateCta unlocked={unlocked} pulse={pulse} onOpenForm={onOpenForm} />
        </div>
      </div>
    </section>
  );
}
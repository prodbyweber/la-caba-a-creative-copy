import React, { useEffect, useRef, useState } from "react";
import { Loader2, Maximize2, Minimize2, Play } from "lucide-react";
import UnlockModule from "@/components/fullaccess/UnlockModule";
import useVimeoPlayer from "@/hooks/useVimeoPlayer";
import useVimeoThumb from "@/hooks/useVimeoThumb";
import { vimeoEmbedUrl } from "@/lib/fullAccess";

// El reproductor se prepara en silencio detrás de la portada: sin autoplay y sin controles.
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

// El CTA se abre en el segundo configurado (4:09 por defecto).
// La barra de carga recorre el vídeo completo (4:22).
const DEFAULT_UNLOCK_SECONDS = 249;

const unlockAt = (settings) => {
  const value = Number(settings?.unlock_seconds);
  return value > 0 ? value : DEFAULT_UNLOCK_SECONDS;
};

const reducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function HeroVSL({
  settings,
  unlocked,
  pulse,
  onUnlock,
  onOpenForm,
  onLockedClick,
  onPlayingChange,
  suspended,
}) {
  const previewRef = useRef(null);
  const [previewFailed, setPreviewFailed] = useState(false);
  const [previewStarted, setPreviewStarted] = useState(false);
  const [previewPlaying, setPreviewPlaying] = useState(false);
  const [previewProgress, setPreviewProgress] = useState(0);
  const [viewport, setViewport] = useState(0);

  const unlockedRef = useRef(unlocked);
  unlockedRef.current = unlocked;

  // Ref sincronizada: el evento play llega antes de que React repinte el estado.
  const previewStartedRef = useRef(false);

  // Sin VSL configurado, el vídeo de portada es el vídeo que se ve y se escucha.
  const hasVimeo = Boolean(settings.vimeo_url);
  const previewUrl = settings.preview_video_url || "";
  const previewMode = !hasVimeo && Boolean(previewUrl) && !previewFailed;
  const unlockSeconds = unlockAt(settings);
  const reduce = reducedMotion();

  const { ratio, ratioValue } = useVimeoThumb(
    hasVimeo ? settings.vimeo_url : "",
    settings.vimeo_poster_url || settings.hero_image_url
  );

  const vimeo = useVimeoPlayer({ settings, unlocked, onUnlock, suspended });

  const playing = hasVimeo ? vimeo.playing : previewPlaying;
  const progress = hasVimeo ? vimeo.progress : previewProgress;
  const started = hasVimeo && vimeo.started;
  // El texto solo se ve antes de empezar y cuando el vídeo ha terminado.
  // En pausa se queda únicamente el icono de play.
  const introVisible = hasVimeo ? !vimeo.started : !previewStarted;

  useEffect(() => {
    if (onPlayingChange) onPlayingChange(playing);
  }, [playing, onPlayingChange]);

  // Altura real del vídeo: ancho de la ventana dividido por su relación de aspecto.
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

  const videoHeight = viewport && ratioValue ? `${Math.round(viewport / ratioValue)}px` : "56.25vw";

  // Portada en bucle silencioso: solo suena si el visitante pulsa play.
  useEffect(() => {
    const el = previewRef.current;
    if (!el || !previewMode || previewStarted) return undefined;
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
      // Solo detiene el bucle de ambiente, nunca la reproducción del visitante.
      if (!previewStartedRef.current) el.pause();
    };
  }, [previewMode, previewStarted]);

  const handleTimeUpdate = (event) => {
    if (!previewStartedRef.current) return;
    const el = event.currentTarget;
    const total = el.duration || 0;
    if (!total) return;
    // La barra avanza durante todo el vídeo.
    setPreviewProgress(Math.min(1, el.currentTime / total));
    // El botón se abre exactamente en el segundo configurado.
    if (el.currentTime >= Math.min(unlockSeconds, total) && !unlockedRef.current) onUnlock();
  };

  const handlePreviewPlay = () => {
    if (previewStartedRef.current) setPreviewPlaying(true);
  };

  const handlePreviewPause = () => {
    if (previewStartedRef.current) setPreviewPlaying(false);
  };

  const handlePreviewEnded = () => {
    const el = previewRef.current;
    previewStartedRef.current = false;
    setPreviewPlaying(false);
    setPreviewStarted(false);
    setPreviewProgress(1);
    if (!unlockedRef.current) onUnlock();
    if (el) {
      el.muted = true;
      el.loop = true;
      try {
        el.currentTime = 0;
      } catch {
        /* noop */
      }
      el.play().catch(() => {});
    }
  };

  // Primer fotograma visible aunque el vídeo no arranque solo.
  const handlePreviewMeta = (event) => {
    const el = event.currentTarget;
    if (previewStarted || el.currentTime > 0.05) return;
    try {
      el.currentTime = 0.05;
    } catch {
      /* noop */
    }
  };

  const startPreview = () => {
    const el = previewRef.current;
    if (!el) return;
    el.loop = false;
    el.muted = false;
    el.volume = 1;
    try {
      el.currentTime = 0;
    } catch {
      /* noop */
    }
    previewStartedRef.current = true;
    setPreviewStarted(true);
    setPreviewPlaying(true);
    el.play().catch(() => setPreviewPlaying(false));
  };

  const resumePreview = () => {
    const el = previewRef.current;
    if (!el) return;
    el.play()
      .then(() => setPreviewPlaying(true))
      .catch(() => setPreviewPlaying(false));
  };

  const pausePreview = () => {
    previewRef.current?.pause();
  };

  return (
    <section className="fa-hero">
      <div
        className={`fa-cover${started ? " is-playing" : ""}`}
        style={{ "--vsl-ratio": ratio, "--video-h": videoHeight }}
        onContextMenu={(event) => event.preventDefault()}
      >
        {hasVimeo ? (
          <div
            ref={vimeo.wrapperRef}
            className={`fa-cover__frame${vimeo.immersive ? " is-immersive" : ""}`}
          >
            <iframe
              ref={vimeo.iframeRef}
              className="fa-cover__vsl"
              src={vimeoEmbedUrl(settings.vimeo_url, EMBED)}
              title="Cabaña Full Access"
              allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
            />

            {vimeo.started ? (
              <>
                <button
                  type="button"
                  className="fa-cover__tap"
                  onClick={vimeo.togglePlay}
                  aria-label={vimeo.playing ? "Pausar el vídeo" : "Reproducir el vídeo"}
                />

                {!vimeo.playing ? (
                  <button
                    type="button"
                    className="fa-glass fa-cover__play"
                    onClick={vimeo.togglePlay}
                    aria-label="Reproducir el vídeo"
                  >
                    <Play size={26} fill="currentColor" strokeWidth={0} />
                  </button>
                ) : null}

                <div className="fa-cover__tools">
                  <button
                    type="button"
                    className="fa-glass fa-glass--sm"
                    onClick={vimeo.toggleFullscreen}
                    aria-label={vimeo.isFullscreen ? "Salir de pantalla completa" : "Pantalla completa"}
                  >
                    {vimeo.isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
                  </button>
                </div>
              </>
            ) : null}
          </div>
        ) : null}

        <div className={`fa-cover__media${started ? " is-hidden" : ""}`} aria-hidden={started}>
          {previewUrl && !previewFailed ? (
            <video
              ref={previewRef}
              src={previewUrl}
              autoPlay={!reduce}
              muted
              loop
              playsInline
              preload="auto"
              onLoadedMetadata={handlePreviewMeta}
              onTimeUpdate={handleTimeUpdate}
              onPlay={handlePreviewPlay}
              onPause={handlePreviewPause}
              onEnded={handlePreviewEnded}
              onError={() => setPreviewFailed(true)}
            />
          ) : null}
          <span className={`fa-cover__vignette${playing ? " is-hidden" : ""}`} aria-hidden="true" />
        </div>

        <div className={`fa-cover__content${introVisible ? "" : " is-hidden"}`}>
          <div className="fa-wrap">
            <div className="fa-cover__text">
              <h1 className="fa-display fa-cover__title">{settings.hero_title}</h1>
              <p className="fa-cover__line">{settings.hero_subtitle}</p>
            </div>
          </div>
        </div>

        {previewMode ? (
          <>
            {previewPlaying ? (
              <button
                type="button"
                className="fa-cover__tap"
                onClick={pausePreview}
                aria-label="Pausar el vídeo"
              />
            ) : (
              <button
                type="button"
                className="fa-glass fa-cover__play"
                onClick={previewStarted ? resumePreview : startPreview}
                aria-label="Reproducir el vídeo"
              >
                <Play size={28} fill="currentColor" strokeWidth={0} />
              </button>
            )}
          </>
        ) : null}

        {hasVimeo && !vimeo.started ? (
          <button
            type="button"
            className="fa-glass fa-cover__play"
            onClick={vimeo.activate}
            aria-label="Reproducir el vídeo"
          >
            {vimeo.loading ? (
              <Loader2 className="fa-spin" size={26} />
            ) : (
              <Play size={28} fill="currentColor" strokeWidth={0} />
            )}
          </button>
        ) : null}
      </div>

      <UnlockModule
        progress={progress}
        unlocked={unlocked}
        pulse={pulse}
        onOpenForm={onOpenForm}
        onLockedClick={onLockedClick}
      />
    </section>
  );
}
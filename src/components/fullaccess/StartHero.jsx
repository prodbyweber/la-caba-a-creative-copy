import React, { useCallback, useEffect, useRef, useState } from "react";
import { Loader2, Play } from "lucide-react";
import WaitCta from "@/components/fullaccess/WaitCta";
import useVslPlayer from "@/hooks/useVslPlayer";
import { vimeoEmbedUrl } from "@/lib/fullAccess";
import { trackMeta } from "@/lib/metaPixel";

// El reproductor se ve como fondo: sin controles, sin barra y sin pantalla completa.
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

const DEFAULT_NOTE = "Mira hasta el final y descubre lo que podemos crear.";

// El vídeo ocupa siempre el marco del hero: estilos propios para que ninguna
// regla externa pueda sacarlo del contenedor.
const MEDIA_STYLE = {
  position: "absolute",
  inset: 0,
  width: "100%",
  height: "100%",
  maxWidth: "100%",
  maxHeight: "100%",
  objectFit: "cover",
  objectPosition: "center",
  display: "block",
};

/**
 * Portada cinematográfica: el VSL ocupa el fondo y el texto va encima.
 * El botón se abre solo cuando el vídeo ha terminado de verdad.
 */
export default function StartHero({
  title,
  subtitle,
  note = DEFAULT_NOTE,
  vimeoUrl,
  videoUrl,
  poster,
  unlockSeconds = 0,
  unlocked,
  pulse,
  onUnlock,
  onEnded,
  onLockedClick,
  onCtaClick,
  onPlayingChange,
}) {
  const hasVimeo = Boolean(vimeoUrl);
  const videoRef = useRef(null);
  const playedRef = useRef(false);
  const timeUnlockedRef = useRef(false);

  const [localProgress, setLocalProgress] = useState(0);
  const [localPlaying, setLocalPlaying] = useState(false);
  const [localStarted, setLocalStarted] = useState(false);
  const [localLoading, setLocalLoading] = useState(false);

  const handleEnded = useCallback(() => {
    trackMeta("VideoComplete");
    if (onEnded) onEnded();
    else if (onUnlock) onUnlock();
  }, [onEnded, onUnlock]);

  // El botón se abre en el minuto exacto de desbloqueo o al terminar el vídeo.
  const unlockByTime = useCallback(
    (seconds) => {
      if (timeUnlockedRef.current) return;
      if (!unlockSeconds || seconds < unlockSeconds) return;
      timeUnlockedRef.current = true;
      if (onUnlock) onUnlock();
    },
    [unlockSeconds, onUnlock]
  );

  const vimeo = useVslPlayer({
    url: hasVimeo ? vimeoUrl : "",
    onEnded: handleEnded,
    onError: onUnlock,
    unlockAt: unlockSeconds,
    onUnlock,
  });

  const playing = hasVimeo ? vimeo.playing : localPlaying;
  const started = hasVimeo ? vimeo.started : localStarted;
  const loading = hasVimeo ? vimeo.loading : localLoading;
  const progress = hasVimeo ? vimeo.progress : localProgress;

  useEffect(() => {
    if (onPlayingChange) onPlayingChange(playing);
  }, [playing, onPlayingChange]);

  const markPlay = () => {
    if (playedRef.current) return;
    playedRef.current = true;
    trackMeta("VideoPlay");
  };

  // Vídeo propio (solo si no hay VSL de Vimeo configurado).
  const playNative = () => {
    const el = videoRef.current;
    if (!el) return;
    setLocalLoading(true);
    el.muted = false;
    el.volume = 1;
    el.play()
      .then(() => setLocalLoading(false))
      .catch(() => {
        el.muted = true;
        el.play()
          .then(() => setLocalLoading(false))
          .catch(() => {
            setLocalLoading(false);
            if (onUnlock) onUnlock();
          });
      });
  };

  const toggleNative = () => {
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) playNative();
    else el.pause();
  };

  const activate = hasVimeo ? vimeo.play : playNative;
  const toggle = hasVimeo ? vimeo.togglePlay : toggleNative;

  const handleCta = () => {
    if (unlocked) {
      trackMeta("ClickEnviarProyecto");
      onCtaClick();
    } else {
      onLockedClick();
    }
  };

  return (
    <section className="fa-hero3" aria-labelledby="vsl-title">
      <div className="fa-vsl">
        <div className="fa-vsl__media">
          {hasVimeo ? (
            <iframe
              ref={vimeo.iframeRef}
              className="fa-vsl__frame"
              src={vimeoEmbedUrl(vimeoUrl, EMBED)}
              title={title || "Vídeo de presentación"}
              allow="autoplay; encrypted-media; picture-in-picture"
              referrerPolicy="strict-origin-when-cross-origin"
            />
          ) : videoUrl ? (
            <video
              ref={videoRef}
              className="fa-vsl__video"
              style={MEDIA_STYLE}
              src={videoUrl}
              poster={poster || undefined}
              playsInline
              preload="auto"
              controls={false}
              disablePictureInPicture
              controlsList="nodownload noplaybackrate noremoteplayback"
              onPlay={() => {
                setLocalPlaying(true);
                setLocalStarted(true);
                markPlay();
              }}
              onPause={() => setLocalPlaying(false)}
              onLoadedMetadata={(event) => {
                // Primer fotograma visible sin descargar el vídeo entero.
                const el = event.currentTarget;
                if (el.currentTime === 0) {
                  try {
                    el.currentTime = 0.05;
                  } catch {
                    /* el navegador aún no admite búsqueda */
                  }
                }
              }}
              onTimeUpdate={(event) => {
                const el = event.currentTarget;
                if (el.duration) setLocalProgress(Math.min(1, el.currentTime / el.duration));
                unlockByTime(el.currentTime);
              }}
              onEnded={() => {
                setLocalPlaying(false);
                setLocalProgress(1);
                handleEnded();
              }}
              onContextMenu={(event) => event.preventDefault()}
            />
          ) : poster ? (
            <img className="fa-vsl__poster" style={MEDIA_STYLE} src={poster} alt="" />
          ) : null}
        </div>

        <span className="fa-vsl__scrim" aria-hidden="true" />

        {started ? (
          <button
            type="button"
            className="fa-vsl__tap"
            onClick={toggle}
            aria-label={playing ? "Pausar el vídeo" : "Reproducir el vídeo"}
          />
        ) : null}

        {!playing ? (
          <button
            type="button"
            className="fa-glass fa-vsl__play"
            onClick={started ? toggle : activate}
            aria-label="Reproducir el vídeo"
          >
            {loading ? (
              <Loader2 className="fa-spin" size={26} />
            ) : (
              <Play size={26} fill="currentColor" strokeWidth={0} />
            )}
          </button>
        ) : null}

        <div className="fa-vsl__copy">
          <h1 className="fa-display fa-vsl__title" id="vsl-title">
            {title}
          </h1>
          {subtitle ? <p className="fa-vsl__line">{subtitle}</p> : null}
        </div>

        <div className={`fa-vsl__bar${started ? " is-on" : ""}`} aria-hidden="true">
          {/* Avance suavizado: arranca con impulso y nunca marca el final antes de tiempo. */}
          <span
            className="fa-vsl__fill"
            style={{ transform: `scaleX(${Math.pow(Math.max(0, progress), 0.62)})` }}
          />
        </div>
      </div>

      <p className={`fa-vsl__hint${started ? " is-in" : ""}`}>{note}</p>

      <WaitCta unlocked={unlocked} pulse={pulse} onClick={handleCta} withSpots={unlocked} />
    </section>
  );
}
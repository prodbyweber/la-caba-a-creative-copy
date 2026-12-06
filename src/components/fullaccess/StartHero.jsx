import React, { useCallback, useEffect, useRef, useState } from "react";
import { Loader2, Play } from "lucide-react";
import WaitCta from "@/components/fullaccess/WaitCta";
import useVslPlayer from "@/hooks/useVslPlayer";
import useCoverSize from "@/hooks/useCoverSize";
import { vimeoEmbedUrl } from "@/lib/fullAccess";
import { trackMeta } from "@/lib/metaPixel";

// El reproductor se ve como fondo: sin controles, sin barra y sin pantalla completa.
const EMBED = {
  autoplay: "0",
  fullscreen: "0",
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
  const mediaRef = useRef(null);
  const playedRef = useRef(false);
  // Mientras sea true, el avance en bucle debe estar reproduciéndose.
  const previewRef = useRef(true);
  const timeUnlockedRef = useRef(false);
  const resetPlayerRef = useRef(() => {});

  const [vimeoBlocked, setVimeoBlocked] = useState(false);
  const [stage, setStage] = useState("preview");

  const [localProgress, setLocalProgress] = useState(0);
  const [localPlaying, setLocalPlaying] = useState(false);
  const [localStarted, setLocalStarted] = useState(false);
  const [localLoading, setLocalLoading] = useState(false);
  // El texto cambia de sitio con un fundido de 300 ms.
  const [copyBelow, setCopyBelow] = useState(false);
  const [copyFade, setCopyFade] = useState(false);

  // Al terminar, el hero vuelve a la portada: el vídeo se para, vuelve al
  // principio y el avance en bucle reaparece en lugar de dejar el último
  // fotograma (y la pantalla final del reproductor).
  const handleEnded = useCallback(() => {
    trackMeta("VideoComplete");
    resetPlayerRef.current();
    setStage("preview");
    previewRef.current = true;
    const el = videoRef.current;
    if (el) {
      try {
        el.currentTime = 0;
      } catch {
        /* el navegador aún no admite búsqueda */
      }
      if (hasVimeo) el.play().catch(() => {});
    }
    if (!hasVimeo) {
      setLocalPlaying(false);
      setLocalStarted(false);
      setLocalProgress(0);
    }
    if (onEnded) onEnded();
    else if (onUnlock) onUnlock();
  }, [hasVimeo, onEnded, onUnlock]);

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

  // Un fallo de Vimeo nunca abre el botón: se avisa y el CTA sigue bloqueado.
  const handleVimeoBlocked = useCallback((error) => {
    const name = String(error?.name || "");
    if (name === "NotAllowedError" || name === "AbortError") return;
    setVimeoBlocked(true);
  }, []);

  const vimeo = useVslPlayer({
    url: hasVimeo ? vimeoUrl : "",
    onEnded: handleEnded,
    onError: handleVimeoBlocked,
    unlockAt: unlockSeconds,
    onUnlock,
  });

  // El reinicio del reproductor vive en el hook: se guarda en una ref para
  // poder llamarlo desde el fin del vídeo sin dependencias circulares.
  useEffect(() => {
    resetPlayerRef.current = vimeo.reset;
  }, [vimeo.reset]);

  // El iframe se dimensiona para llenar el marco recortando lo que sobra.
  const cover = useCoverSize(mediaRef);

  useEffect(() => {
    if (!hasVimeo || stage !== "vimeo") return undefined;
    if (vimeo.ready) {
      setVimeoBlocked(false);
      return undefined;
    }
    const timer = window.setTimeout(() => setVimeoBlocked(true), 12000);
    return () => window.clearTimeout(timer);
  }, [hasVimeo, stage, vimeo.ready]);

  const vimeoWatch = (() => {
    const match = String(vimeoUrl || "").match(/vimeo\.com\/(?:video\/)?(\d+)/);
    if (!match) return "";
    const hash = String(vimeoUrl).match(/[?&]h=([a-zA-Z0-9]+)/);
    return `https://vimeo.com/${match[1]}${hash ? `/${hash[1]}` : ""}`;
  })();

  const playing = hasVimeo ? vimeo.playing : localPlaying;
  const started = hasVimeo ? vimeo.started : localStarted;
  const loading = hasVimeo ? vimeo.loading : localLoading;
  const progress = hasVimeo ? vimeo.progress : localProgress;

  // Con el vídeo en marcha (o en pausa a medias) el texto baja bajo la barra
  // de avance; al terminar vuelve a la portada.
  const detached = started && progress < 1;

  useEffect(() => {
    if (copyBelow === detached) return undefined;
    setCopyFade(true);
    const move = window.setTimeout(() => setCopyBelow(detached), 150);
    return () => window.clearTimeout(move);
  }, [detached, copyBelow]);

  // El fundido siempre termina en opacidad 1: el texto nunca queda invisible.
  useEffect(() => {
    if (!copyFade) return undefined;
    const show = window.setTimeout(() => setCopyFade(false), 300);
    return () => window.clearTimeout(show);
  }, [copyFade]);

  // El embed solo se muestra cuando el reproductor ya está listo: nunca dos vídeos a la vez.
  const embedOn = hasVimeo && stage === "vimeo" && vimeo.ready && !vimeoBlocked;

  // El avance de portada arranca solo, mudo y en bucle. Si el navegador bloquea
  // el autoplay (por ejemplo dentro de un iframe) se reintenta al primer gesto.
  useEffect(() => {
    const el = videoRef.current;
    if (!el) return undefined;

    el.muted = true;
    el.loop = true;

    const start = () => {
      if (!previewRef.current || !el.isConnected || !el.paused) return;
      el.play().catch(() => {});
    };

    start();
    el.addEventListener("canplay", start);
    el.addEventListener("loadeddata", start);
    const gestures = ["pointerdown", "touchstart", "keydown", "scroll"];
    gestures.forEach((event) => window.addEventListener(event, start, { passive: true }));
    const retry = window.setInterval(start, 2000);

    return () => {
      el.removeEventListener("canplay", start);
      el.removeEventListener("loadeddata", start);
      gestures.forEach((event) => window.removeEventListener(event, start));
      window.clearInterval(retry);
    };
  }, [videoUrl]);

  // Si Vimeo falla, el avance vuelve a moverse en lugar de quedarse congelado.
  useEffect(() => {
    if (!vimeoBlocked) return;
    const el = videoRef.current;
    if (!el) return;
    previewRef.current = true;
    el.play().catch(() => {});
  }, [vimeoBlocked]);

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

  // El primer clic cambia el avance en bucle por el VSL completo de Vimeo.
  const handlePlay = () => {
    markPlay();
    if (stage === "preview") {
      setStage("vimeo");
      // El avance en bucle se detiene para no competir con el VSL.
      previewRef.current = false;
      const el = videoRef.current;
      if (el) el.pause();
      activate();
      return;
    }
    if (started) toggle();
    else activate();
  };

  const handleCta = () => {
    if (unlocked) {
      trackMeta("ClickEnviarProyecto");
      onCtaClick();
    } else {
      onLockedClick();
    }
  };

  // El texto se pinta una sola vez, en la posición que toque.
  const copyBlock = (extraClass) => (
    <div className={`fa-vsl__copy${extraClass}${copyFade ? " is-fade" : ""}`}>
      <h1 className="fa-display fa-vsl__title" id="vsl-title">
        {title}
      </h1>
      {subtitle ? <p className="fa-vsl__line">{subtitle}</p> : null}
    </div>
  );

  return (
    <section className="fa-hero3" aria-labelledby="vsl-title">
      <div
        className={`fa-vsl${embedOn ? " is-vimeo" : ""}${playing ? " is-playing" : ""}`}
      >
        <div className="fa-vsl__media" ref={mediaRef}>
          {/* Primer avance: el vídeo subido, en bucle, mudo y a sangre. */}
          {videoUrl ? (
            <video
              ref={videoRef}
              className="fa-vsl__video"
              style={{ ...MEDIA_STYLE, opacity: embedOn ? 0 : 1, transition: "opacity 0.35s ease" }}
              src={videoUrl}
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
              controls={false}
              disablePictureInPicture
              controlsList="nodownload noplaybackrate noremoteplayback"
              onPlay={
                hasVimeo
                  ? undefined
                  : () => {
                      setLocalPlaying(true);
                      setLocalStarted(true);
                      markPlay();
                    }
              }
              onPause={hasVimeo ? undefined : () => setLocalPlaying(false)}
              onLoadedMetadata={(event) => {
                // Fuerza el primer fotograma: el vídeo se ve aunque el navegador
                // bloquee la reproducción automática.
                const el = event.currentTarget;
                if (el.currentTime === 0) {
                  try {
                    el.currentTime = 0.05;
                  } catch {
                    /* el navegador aún no admite búsqueda */
                  }
                }
              }}
              onTimeUpdate={
                hasVimeo
                  ? undefined
                  : (event) => {
                      const el = event.currentTarget;
                      if (el.duration) setLocalProgress(Math.min(1, el.currentTime / el.duration));
                      unlockByTime(el.currentTime);
                    }
              }
              onEnded={
                hasVimeo
                  ? undefined
                  : () => {
                      setLocalPlaying(false);
                      setLocalProgress(1);
                      handleEnded();
                    }
              }
              onContextMenu={(event) => event.preventDefault()}
            />
          ) : poster ? (
            <img className="fa-vsl__poster" style={MEDIA_STYLE} src={poster} alt="" />
          ) : null}

          {/* Vimeo: montado desde el inicio para entrar sin esperas al pulsar play. */}
          {hasVimeo ? (
            <div
              style={{
                position: "absolute",
                top: "50%",
                left: "50%",
                width: cover.width || "100%",
                height: cover.height || "100%",
                transform: "translate(-50%, -50%)",
                zIndex: 2,
                background: "#000",
                opacity: embedOn ? 1 : 0,
                pointerEvents: embedOn ? "auto" : "none",
                transition: "opacity 0.35s ease",
              }}
            >
              <iframe
                ref={vimeo.iframeRef}
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  width: "100%",
                  height: "100%",
                  display: "block",
                  border: 0,
                }}
                src={vimeoEmbedUrl(vimeoUrl, EMBED)}
                title={title || "Vídeo de presentación"}
                allow="autoplay; picture-in-picture; clipboard-write; encrypted-media; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
              />
            </div>
          ) : null}
        </div>

        <span className="fa-vsl__scrim" aria-hidden="true" />

        {vimeoBlocked ? (
          <div className="fa-vsl__blocked" role="status">
            <p>Vimeo no permite incrustar este vídeo en este dominio.</p>
            {vimeoWatch ? (
              <a href={vimeoWatch} target="_blank" rel="noreferrer">
                Ver el vídeo en Vimeo
              </a>
            ) : null}
          </div>
        ) : null}

        {started ? (
          <button
            type="button"
            className="fa-vsl__tap"
            onClick={toggle}
            aria-label={playing ? "Pausar el vídeo" : "Reproducir el vídeo"}
          />
        ) : null}

        {!playing && !vimeoBlocked ? (
          <button
            type="button"
            className="fa-glass fa-vsl__play"
            onClick={handlePlay}
            aria-label="Reproducir el vídeo"
          >
            {loading ? (
              <Loader2 className="fa-spin" size={26} />
            ) : (
              <Play size={26} fill="currentColor" strokeWidth={0} />
            )}
          </button>
        ) : null}

        {copyBelow ? null : copyBlock("")}

        <div className={`fa-vsl__bar${started ? " is-on" : ""}`} aria-hidden="true">
          {/* Avance suavizado: arranca con impulso y nunca marca el final antes de tiempo. */}
          <span
            className="fa-vsl__fill"
            style={{ transform: `scaleX(${Math.pow(Math.max(0, progress), 0.62)})` }}
          />
        </div>
      </div>

      {copyBelow ? copyBlock(` is-below${embedOn ? " is-vimeo" : ""}`) : null}

      <p className="fa-vsl__hint is-in">{note}</p>

      <WaitCta unlocked={unlocked} pulse={pulse} onClick={handleCta} withSpots={unlocked} />
    </section>
  );
}
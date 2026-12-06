import React, { useCallback, useEffect, useRef, useState } from "react";
import { Loader2, Play } from "lucide-react";
import WaitCta from "@/components/fullaccess/WaitCta";
import AuthorityStrip from "@/components/fullaccess/AuthorityStrip";
import { trackMeta } from "@/lib/metaPixel";

const captionFor = (t) => {
  if (t <= 0.0001) return "Dale play para empezar";
  if (t < 0.6) return "Mira el vídeo completo para desbloquear EL ACCESO";
  if (t < 0.9) return "Ya casi, se desbloquea al terminar";
  return "Último tramo…";
};

const clock = (seconds) => {
  const total = Math.max(0, Math.ceil(seconds || 0));
  return `-${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
};

/**
 * Portada con el VSL en línea: mismo marco, sin modal ni pantalla completa.
 * El titular vive arriba y baja debajo del vídeo mientras se reproduce.
 */
export default function StartHero({
  title,
  videoUrl,
  poster,
  artists = [],
  unlocked,
  pulse,
  onUnlock,
  onEnded,
  onLockedClick,
  onCtaClick,
}) {
  const videoRef = useRef(null);
  const fillRef = useRef(null);
  const playedRef = useRef(false);

  const [playing, setPlaying] = useState(false);
  const [starting, setStarting] = useState(false);
  const [remaining, setRemaining] = useState(0);
  const [caption, setCaption] = useState("Dale play para empezar");

  // La barra se interpola con rAF y se pinta con transform: cero saltos.
  useEffect(() => {
    let frame = 0;
    let stamp = 0;
    let lastP = -1;

    const loop = (now) => {
      const el = videoRef.current;
      if (el) {
        const duration = el.duration || 0;
        if (duration > 0) {
          const t = Math.min(1, Math.max(0, el.currentTime / duration));
          const p = Math.pow(t, 0.7);
          if (fillRef.current && p !== lastP) {
            fillRef.current.style.transform = `scaleX(${p})`;
            lastP = p;
          }
          if (now - stamp > 200) {
            stamp = now;
            setRemaining(Math.max(0, duration - el.currentTime));
            setCaption(captionFor(t));
          }
        }
      }
      frame = window.requestAnimationFrame(loop);
    };

    frame = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(frame);
  }, []);

  // Primer fotograma visible sin arrancar el vídeo.
  const handleMeta = (event) => {
    const el = event.currentTarget;
    if (el.currentTime > 0.05) return;
    try {
      el.currentTime = 0.05;
    } catch {
      /* noop */
    }
  };

  const play = useCallback(() => {
    const el = videoRef.current;
    if (!el) return;
    setStarting(true);
    el.muted = false;
    el.volume = 1;
    el.play()
      .then(() => setStarting(false))
      .catch(() => {
        // Si el navegador exige silencio, se reproduce igualmente.
        el.muted = true;
        el.play()
          .then(() => setStarting(false))
          .catch(() => {
            // Un vídeo que no arranca no puede dejar la página cerrada.
            setStarting(false);
            if (onUnlock) onUnlock();
          });
      });
  }, []);

  const toggle = () => {
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) play();
    else el.pause();
  };

  const handlePlay = () => {
    setPlaying(true);
    setStarting(false);
    if (!playedRef.current) {
      playedRef.current = true;
      trackMeta("VideoPlay");
    }
  };

  const handleEnded = () => {
    setPlaying(false);
    setRemaining(0);
    setCaption(captionFor(1));
    if (fillRef.current) fillRef.current.style.transform = "scaleX(1)";
    trackMeta("VideoComplete");
    if (onEnded) onEnded();
    else if (onUnlock) onUnlock();
  };

  const handleError = () => {
    // Sin vídeo reproducible la página no puede quedarse cerrada.
    if (onUnlock) onUnlock();
  };

  const handleCta = () => {
    if (unlocked) {
      trackMeta("ClickEnviarProyecto");
      onCtaClick();
    } else {
      onLockedClick();
    }
  };

  return (
    <section className="fa-hero fa-hero2" aria-labelledby="vsl-title">
      <div className={`fa-h1wrap${playing ? " is-out" : ""}`}>
        <div className="fa-wrap">
          <h1 className="fa-display fa-herotitle" id="vsl-title">
            {title}
          </h1>
        </div>
      </div>

      <div className="fa-player">
        <video
          ref={videoRef}
          className="fa-player__video"
          src={videoUrl || undefined}
          poster={poster || undefined}
          playsInline
          preload="metadata"
          muted
          controls={false}
          disablePictureInPicture
          controlsList="nodownload noplaybackrate noremoteplayback"
          onLoadedMetadata={handleMeta}
          onPlay={handlePlay}
          onPause={() => setPlaying(false)}
          onEnded={handleEnded}
          onError={handleError}
          onContextMenu={(event) => event.preventDefault()}
        />

        <button
          type="button"
          className="fa-player__tap"
          onClick={toggle}
          aria-label={playing ? "Pausar el vídeo" : "Reproducir el vídeo"}
        />

        {!playing ? (
          <span className="fa-glass fa-player__play" aria-hidden="true">
            {starting ? <Loader2 className="fa-spin" size={26} /> : <Play size={26} fill="currentColor" strokeWidth={0} />}
          </span>
        ) : null}
      </div>

      <div className="fa-player__bar" aria-hidden="true">
        <span ref={fillRef} className="fa-player__fill" />
      </div>

      <div className="fa-player__meta">
        <p className="fa-player__caption" aria-live="polite">
          {caption}
        </p>
        <span className="fa-player__time">{clock(remaining)}</span>
      </div>

      <div className={`fa-titlebelow${playing ? " is-in" : ""}`} aria-hidden={!playing}>
        <p className="fa-titlebelow__text">{title}</p>
      </div>

      <WaitCta unlocked={unlocked} pulse={pulse} onClick={handleCta} />

      <AuthorityStrip artists={artists} />
    </section>
  );
}
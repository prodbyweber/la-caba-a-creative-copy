import React, { useCallback, useEffect, useRef, useState } from "react";
import { Loader2, Play } from "lucide-react";
import CtaButton from "@/components/fullaccess/start/CtaButton";
import { trackCustom } from "@/lib/metaPixel";
import { HERO_EYEBROW, HERO_LINE, HERO_NOTE, HERO_TITLE } from "@/lib/startVsl";

/** p = (currentTime / duration)^0.75: la barra va por delante y llega al 100 % al terminar. */
const shape = (raw) => Math.pow(Math.min(1, Math.max(0, raw)), 0.75);

export default function StartHero({
  settings = {},
  unlocked,
  pulse,
  revealed,
  onEnded,
  onPlayingChange,
  onCta,
  onLockedClick,
  onReadFirst,
}) {
  const videoRef = useRef(null);
  const fillRef = useRef(null);
  const rafRef = useRef(0);
  const playedRef = useRef(false);
  const halfRef = useRef(false);
  const doneRef = useRef(false);

  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  const [waiting, setWaiting] = useState(false);

  const src = settings.preview_video_url || "";

  useEffect(() => {
    if (onPlayingChange) onPlayingChange(playing);
  }, [playing, onPlayingChange]);

  const finish = useCallback(() => {
    if (doneRef.current) return;
    doneRef.current = true;
    setPlaying(false);
    setWaiting(false);
    if (fillRef.current) fillRef.current.style.width = "100%";
    trackCustom("VideoComplete");
    onEnded();
  }, [onEnded]);

  const paint = useCallback(() => {
    const el = videoRef.current;
    const fill = fillRef.current;
    if (!el || !fill) return;
    const total = el.duration || 0;
    const raw = total ? el.currentTime / total : 0;
    fill.style.width = `${shape(raw) * 100}%`;
    if (raw >= 0.5 && !halfRef.current) {
      halfRef.current = true;
      trackCustom("Video50");
    }
    if (total && el.currentTime >= total - 0.25) finish();
  }, [finish]);

  // La barra se mueve con el vídeo, no con los eventos de tiempo del navegador.
  useEffect(() => {
    if (!playing) return undefined;
    const tick = () => {
      paint();
      rafRef.current = window.requestAnimationFrame(tick);
    };
    rafRef.current = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafRef.current);
  }, [playing, paint]);

  // Sin vídeo disponible el envío no puede quedarse bloqueado.
  useEffect(() => {
    if (!src) finish();
  }, [src, finish]);

  const play = () => {
    const el = videoRef.current;
    if (!el) return;
    setWaiting(true);
    el.muted = false;
    el.volume = 1;
    const result = el.play();
    if (result && typeof result.catch === "function") {
      result.catch(() => {
        setWaiting(false);
        setPlaying(false);
      });
    }
  };

  const pause = () => {
    videoRef.current?.pause();
  };

  const handlePlay = () => {
    setWaiting(false);
    setStarted(true);
    setPlaying(true);
    if (!playedRef.current) {
      playedRef.current = true;
      trackCustom("VideoPlay");
    }
  };

  const handleMeta = () => {
    const el = videoRef.current;
    if (!el || started) return;
    try {
      el.currentTime = 0.05;
    } catch {
      /* el navegador decide */
    }
  };

  return (
    <section className="vsl-hero" id="video">
      <div className="fa-wrap">
        <span className="fa-eyebrow vsl-hero__eyebrow">{HERO_EYEBROW}</span>
        <h1 className="fa-display vsl-hero__title">{HERO_TITLE}</h1>
        <p className="vsl-hero__line">{HERO_LINE}</p>

        <div className="vsl-frame">
          {src ? (
            <video
              ref={videoRef}
              className="vsl-frame__video"
              src={src}
              playsInline
              preload="auto"
              onLoadedMetadata={handleMeta}
              onPlay={handlePlay}
              onPlaying={() => setWaiting(false)}
              onPause={() => setPlaying(false)}
              onEnded={finish}
              onError={finish}
              onContextMenu={(event) => event.preventDefault()}
            />
          ) : null}

          {playing ? (
            <button
              type="button"
              className="vsl-tap"
              onClick={pause}
              aria-label="Pausar el vídeo"
            />
          ) : (
            <button
              type="button"
              className="vsl-play"
              onClick={play}
              aria-label="Reproducir el vídeo"
            >
              {waiting ? (
                <Loader2 className="fa-spin" size={26} />
              ) : (
                <Play size={28} fill="currentColor" strokeWidth={0} />
              )}
              {!started ? <span className="vsl-play__hint">Activa el sonido</span> : null}
            </button>
          )}

          <div
            className="vsl-progress"
            role="progressbar"
            aria-label="Progreso del vídeo"
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <span ref={fillRef} className="vsl-progress__fill" />
          </div>
        </div>

        <div className="vsl-hero__cta">
          <CtaButton
            unlocked={unlocked}
            pulse={pulse}
            onClick={unlocked ? onCta : onLockedClick}
          />
          <p className="vsl-hero__note">{HERO_NOTE}</p>
          {!revealed ? (
            <button type="button" className="vsl-readfirst" onClick={onReadFirst}>
              Prefiero leer primero
            </button>
          ) : null}
        </div>
      </div>
    </section>
  );
}
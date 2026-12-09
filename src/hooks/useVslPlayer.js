import { useCallback, useEffect, useRef, useState } from "react";
import { loadVimeoPlayer } from "@/lib/vimeoPlayer";
import { claimPlayback, releasePlayback } from "@/lib/videoBus";

const PLAYER_ID = "vsl-hero";

/**
 * VSL de la portada: el vídeo va de fondo, sin controles propios, y solo arranca
 * con el clic del visitante. El estado de carga dura hasta que Vimeo confirma
 * "playing", así el indicador nunca desaparece antes de tiempo.
 */
export default function useVslPlayer({ url, onEnded, onError, unlockAt = 0, onUnlock }) {
  const iframeRef = useRef(null);
  const playerRef = useRef(null);
  const readyRef = useRef(false);
  const pendingRef = useRef(false);
  const playRef = useRef(() => {});
  const endedRef = useRef(onEnded);
  const errorRef = useRef(onError);
  const unlockRef = useRef(onUnlock);
  const unlockAtRef = useRef(unlockAt);
  const timeUnlockedRef = useRef(false);

  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    endedRef.current = onEnded;
    errorRef.current = onError;
    unlockRef.current = onUnlock;
    unlockAtRef.current = unlockAt;
  }, [onEnded, onError, onUnlock, unlockAt]);

  const play = useCallback(() => {
    const player = playerRef.current;
    setLoading(true);
    if (!player || !readyRef.current) {
      // Se arranca en cuanto Vimeo esté listo: la pulsación nunca se pierde.
      pendingRef.current = true;
      return;
    }
    player.setMuted(false).catch(() => {});
    player.setVolume(1).catch(() => {});
    claimPlayback(PLAYER_ID, () => player.pause().catch(() => {}));
    player.play().catch(() => {
      // Si el navegador no deja sonar el vídeo en ese instante, arranca en mudo
      // antes que quedarse parado esperando un segundo clic.
      player.setMuted(true).catch(() => {});
      player.play().catch(() => setLoading(false));
    });
  }, []);

  useEffect(() => {
    playRef.current = play;
  }, [play]);

  useEffect(() => {
    if (!url) return undefined;
    let cancelled = false;
    let player;

    const boot = () => {
      loadVimeoPlayer()
        .then((Vimeo) => {
          if (cancelled || !iframeRef.current) return;
          player = new Vimeo.Player(iframeRef.current);
          playerRef.current = player;

          player.on("playing", () => {
            setLoading(false);
            setPlaying(true);
            setStarted(true);
            player.setMuted(false).catch(() => {});
            player.setVolume(1).catch(() => {});
          });

          player.on("pause", () => {
            setPlaying(false);
            releasePlayback(PLAYER_ID);
          });

          player.on("timeupdate", (data) => {
            const total = data?.duration || 0;
            if (total > 0) setProgress(Math.min(1, (data.seconds || 0) / total));
            const seconds = data?.seconds || 0;
            if (unlockAtRef.current > 0 && seconds >= unlockAtRef.current && !timeUnlockedRef.current) {
              timeUnlockedRef.current = true;
              if (unlockRef.current) unlockRef.current();
            }
          });

          player.on("ended", () => {
            setPlaying(false);
            setProgress(1);
            releasePlayback(PLAYER_ID);
            if (endedRef.current) endedRef.current();
          });

          player.on("error", (data) => {
            setLoading(false);
            setReady(false);
            if (errorRef.current) errorRef.current(data);
          });

          player
            .ready()
            .then(() => {
              if (cancelled) return;
              readyRef.current = true;
              setReady(true);
              player.setPlaybackRate(1).catch(() => {});
              if (pendingRef.current) {
                pendingRef.current = false;
                playRef.current();
              }
            })
            .catch(() => setLoading(false));
        })
        .catch(() => {
          setLoading(false);
          if (errorRef.current) errorRef.current();
        });
    };

    const handle =
      typeof window.requestIdleCallback === "function"
        ? window.requestIdleCallback(boot, { timeout: 1500 })
        : window.setTimeout(boot, 300);

    return () => {
      cancelled = true;
      if (typeof window.cancelIdleCallback === "function") window.cancelIdleCallback(handle);
      else window.clearTimeout(handle);
      releasePlayback(PLAYER_ID);
      try {
        player?.destroy?.();
      } catch {
        /* el reproductor ya no existe */
      }
      playerRef.current = null;
      readyRef.current = false;
      setReady(false);
    };
  }, [url]);

  const togglePlay = useCallback(() => {
    const player = playerRef.current;
    if (!player) return;
    if (playing) {
      player.pause().catch(() => {});
      return;
    }
    play();
  }, [play, playing]);

  // Vuelve al estado inicial: parado, al principio y sin avance marcado.
  const reset = useCallback(() => {
    const player = playerRef.current;
    releasePlayback(PLAYER_ID);
    setPlaying(false);
    setStarted(false);
    setProgress(0);
    setLoading(false);
    if (!player) return;
    player.pause().catch(() => {});
    player.setCurrentTime(0).catch(() => {});
  }, []);

  return { iframeRef, ready, loading, playing, started, progress, play, togglePlay, reset };
}
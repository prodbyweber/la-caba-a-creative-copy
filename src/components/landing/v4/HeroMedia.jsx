import React, { useCallback, useEffect, useMemo, useState } from "react";

const IMAGE_MS = 5000;
const FADE_MS = 1200;
const VIDEO_SAFETY_MS = 20000;

function useMediaQuery(query) {
  const [match, setMatch] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(query);
    setMatch(mq.matches);
    const onChange = (event) => setMatch(event.matches);
    if (mq.addEventListener) mq.addEventListener("change", onChange);
    else mq.addListener(onChange);
    return () => {
      if (mq.removeEventListener) mq.removeEventListener("change", onChange);
      else mq.removeListener(onChange);
    };
  }, [query]);
  return match;
}

/**
 * Fondo del hero: vídeos en silencio e imágenes en secuencia, con un fundido
 * cruzado de 1,2 s. Un único vídeo se reproduce en bucle.
 */
export default function HeroMedia({ items = [], poster = "" }) {
  const list = useMemo(
    () => (Array.isArray(items) ? items : []).filter((i) => i && i.url && i.is_visible !== false),
    [items]
  );
  const reduce = useMediaQuery("(prefers-reduced-motion: reduce)");
  const mobile = useMediaQuery("(max-width: 767px)");
  const [index, setIndex] = useState(0);
  const [previous, setPrevious] = useState(-1);

  const single = list.length <= 1;

  const advance = useCallback(() => {
    setIndex((current) => {
      setPrevious(current);
      return (current + 1) % list.length;
    });
  }, [list.length]);

  useEffect(() => {
    if (previous < 0) return undefined;
    const timer = setTimeout(() => setPrevious(-1), FADE_MS + 120);
    return () => clearTimeout(timer);
  }, [previous, index]);

  const current = list[index] || null;
  const next = single || !current ? null : list[(index + 1) % list.length];

  useEffect(() => {
    if (reduce || single || !current) return undefined;
    const timer = setTimeout(advance, current.type === "image" ? IMAGE_MS : VIDEO_SAFETY_MS);
    return () => clearTimeout(timer);
  }, [current, reduce, single, advance, index]);

  useEffect(() => {
    if (!next || next.type !== "image") return;
    const img = new Image();
    img.src = mobile && next.mobile_url ? next.mobile_url : next.url;
  }, [next, mobile]);

  const srcOf = (item) => (mobile && item.mobile_url ? item.mobile_url : item.url);

  if (reduce) {
    return poster ? (
      <img className="ccl-media__el" src={poster} alt="" fetchPriority="high" />
    ) : null;
  }

  const layers = [];
  if (previous >= 0 && list[previous]) {
    layers.push({ key: `item-${previous}`, item: list[previous], on: false });
  }
  if (current) layers.push({ key: `item-${index}`, item: current, on: true });

  return (
    <>
      {poster ? (
        <img className="ccl-media__el" src={poster} alt="" fetchPriority="high" />
      ) : null}

      {layers.map(({ key, item, on }) => (
        <div key={key} className={`l4-hero__layer${on ? " is-on" : ""}`}>
          {item.type === "video" ? (
            <video
              className="ccl-media__el"
              src={srcOf(item)}
              poster={item.poster_url || poster || undefined}
              autoPlay
              muted
              loop={single}
              playsInline
              preload={on ? "auto" : "metadata"}
              controls={false}
              disablePictureInPicture
              disableRemotePlayback
              controlsList="nodownload nofullscreen noremoteplayback"
              onEnded={single ? undefined : advance}
              tabIndex={-1}
              aria-hidden="true"
            />
          ) : (
            <img
              className="ccl-media__el"
              src={srcOf(item)}
              alt={item.alt || ""}
              loading={on ? "eager" : "lazy"}
              fetchPriority={on ? "high" : "low"}
            />
          )}
        </div>
      ))}

      {next && next.type === "video" ? (
        <span className="l4-hero__preload" aria-hidden="true">
          <video src={srcOf(next)} preload="metadata" muted tabIndex={-1} />
        </span>
      ) : null}
    </>
  );
}
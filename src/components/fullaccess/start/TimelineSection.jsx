import React, { useCallback, useEffect, useRef } from "react";
import Reveal from "@/components/fullaccess/start/Reveal";
import StageGenres from "@/components/fullaccess/StageGenres";
import StageStudio from "@/components/fullaccess/StageStudio";
import StageVideo from "@/components/fullaccess/StageVideo";
import { STAGES } from "@/lib/startVsl";

const reduced = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Línea de tiempo vertical 1-2-3 que se va dibujando con el scroll. */
export default function TimelineSection({ settings = {} }) {
  const holderRef = useRef(null);
  const fillRef = useRef(null);

  const measure = useCallback(() => {
    const holder = holderRef.current;
    const fill = fillRef.current;
    if (!holder || !fill) return;
    const rect = holder.getBoundingClientRect();
    const anchor = window.innerHeight * 0.72;
    const ratio = (anchor - rect.top) / (rect.height || 1);
    fill.style.height = `${Math.min(1, Math.max(0, ratio)) * 100}%`;
  }, []);

  useEffect(() => {
    if (reduced()) {
      if (fillRef.current) fillRef.current.style.height = "100%";
      return undefined;
    }

    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        measure();
      });
    };

    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [measure]);

  return (
    <section className="vsl-sec vsl-sec--clean" id="metodologia">
      <div className="fa-wrap">
        <Reveal as="h2" className="fa-display vsl-big">
          {settings.method_title || "Cómo trabajo contigo"}
        </Reveal>
        <Reveal as="p" delay={80} className="vsl-lead">
          {settings.method_subtitle || "Tres etapas, de tu sonido a tu lanzamiento"}
        </Reveal>

        <div className="vsl-tl" ref={holderRef}>
          <span className="vsl-tl__rail" aria-hidden="true">
            <span className="vsl-tl__fill" ref={fillRef} />
          </span>

          {STAGES.map((stage, index) => (
            <Reveal as="article" key={stage.num} delay={index * 80} className="vsl-tl__item">
              <span className="vsl-tl__num" aria-hidden="true">
                {stage.num}
              </span>
              <h3 className="fa-display vsl-tl__title">{stage.title}</h3>
              <p className="vsl-tl__text">{stage.text}</p>

              <div className="vsl-tags">
                {stage.items.map((item) => (
                  <span className="vsl-tag" key={item}>
                    {item}
                  </span>
                ))}
              </div>

              {stage.media === "genres" ? (
                <div className="vsl-tl__media">
                  <StageGenres />
                </div>
              ) : null}

              {stage.media === "flowcamp" ? (
                <div className="vsl-tl__media">
                  {settings.studio_video_url ? (
                    <StageStudio url={settings.studio_video_url} />
                  ) : (
                    <StageVideo youtubeId={stage.youtubeId} />
                  )}
                </div>
              ) : null}
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
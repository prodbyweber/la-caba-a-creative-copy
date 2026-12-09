import React, { useMemo } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import HeroRotator, { normalizeFrames } from "@/components/landing/v3/HeroRotator";
import HeroMedia from "./HeroMedia";

function Cta({ label, link, primary, onNavigate }) {
  if (!label) return null;
  const className = `ccl-btn ${primary ? "ccl-btn--primary" : "ccl-btn--ghost"}`;
  if (link && link.startsWith("#")) {
    return (
      <button type="button" className={className} onClick={() => onNavigate(link.slice(1))}>
        {label}
        {primary ? <ArrowRight size={14} /> : null}
      </button>
    );
  }
  return (
    <Link to={link || "/admision"} className={className}>
      {label}
      {primary ? <ArrowRight size={14} /> : null}
    </Link>
  );
}

/** Hero cinemático: media de fondo editable y el titular animado de siempre. */
export default function LandingHero4({ data, onNavigate }) {
  const frames = useMemo(() => normalizeFrames(data.hero_frames), [data.hero_frames]);
  const last = frames[frames.length - 1];
  const headline = last
    ? `${last.top} ${last.prefix} ${last.word}`.replace(/\s+/g, " ").trim()
    : "Cabaña Creative";

  return (
    <section className="ccl-snap ccl-hero5 l4-hero" id="top">
      <div className="ccl-hero5__media">
        <HeroMedia items={data.hero_media} poster={data.hero_poster_url} />
        <span className="ccl-hero5__shade" aria-hidden="true" />
        <span className="ccl-hero5__vignette" aria-hidden="true" />
      </div>

      <div className="ccl-wrap ccl-hero5__inner">
        <h1 className="ccl-sr-only">{headline}</h1>
        <HeroRotator
          frames={frames}
          finalTop={data.hero_final_top}
          finalWord={data.hero_final_word}
          finalHold={data.hero_final_hold_ms}
          subtitle={data.hero_subtitle}
          eyebrow={data.hero_eyebrow}
          lead={data.hero_lead}
        />

        <div className="ccl-hero5__ctas l4-hero__ctas">
          <Cta
            label={data.hero_cta1_label}
            link={data.hero_cta1_link}
            primary
            onNavigate={onNavigate}
          />
          <Cta label={data.hero_cta2_label} link={data.hero_cta2_link} onNavigate={onNavigate} />
        </div>
      </div>
    </section>
  );
}
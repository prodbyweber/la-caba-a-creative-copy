import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check } from "lucide-react";
import Reveal from "./Reveal";

function Cta({ label, link }) {
  if (!label) return null;
  const content = (
    <>
      {label}
      <ArrowRight size={14} />
    </>
  );
  if (link && link.startsWith("http")) {
    return (
      <a className="ccl-btn ccl-btn--primary" href={link} target="_blank" rel="noreferrer">
        {content}
      </a>
    );
  }
  return (
    <Link className="ccl-btn ccl-btn--primary" to={link || "/reservas"}>
      {content}
    </Link>
  );
}

/** Estudio de grabación: texto, equipamiento, galería y reserva. */
export default function StudioSection({ data }) {
  const features = (data.estudio_features || []).filter(Boolean);
  const gallery = (data.estudio_gallery || []).filter((img) => img && img.url && img.is_visible !== false);

  return (
    <section id="estudio" className="l4-sec l4-studio">
      <div className="ccl-wrap">
        <div className="l4-studio__grid">
          <Reveal className="l4-studio__body">
            <p className="ccl-eyebrow">Estudio</p>
            <h2 className="ccl-display ccl-h2">{data.estudio_title}</h2>
            <p className="ccl-lead">{data.estudio_text}</p>

            {features.length ? (
              <ul className="l4-studio__features">
                {features.map((feature) => (
                  <li key={feature}>
                    <Check size={14} aria-hidden="true" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            ) : null}

            <Cta label={data.estudio_cta_label} link={data.estudio_cta_link} />
          </Reveal>

          <div className="l4-studio__gallery">
            {gallery.map((image, index) => (
              <Reveal
                key={`${image.url}-${index}`}
                delay={index * 80}
                className={`l4-studio__shot${index === 0 ? " is-lead" : ""}`}
              >
                <img src={image.url} alt={image.alt || "Estudio de grabación en Madrid"} loading="lazy" />
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
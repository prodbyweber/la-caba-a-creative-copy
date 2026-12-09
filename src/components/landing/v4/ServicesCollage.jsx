import React from "react";
import Reveal from "./Reveal";
import AmbientVideo from "@/components/landing/v3/AmbientVideo";

const SIZES = ["wide", "tall", "small", "small"];

/** Collage bento de servicios: cada tarjeta lleva al bloque de su sección. */
export default function ServicesCollage({ data, onNavigate }) {
  const cards = (data.service_cards || []).filter((card) => card && card.is_visible !== false);

  return (
    <section id="servicios" className="l4-sec l4-services">
      <div className="ccl-wrap">
        <Reveal className="l4-head">
          <p className="ccl-eyebrow">Servicios</p>
          <h2 className="ccl-display ccl-h2">{data.servicios_title}</h2>
          <p className="ccl-lead">{data.servicios_intro}</p>
        </Reveal>

        <div className="l4-collage">
          {cards.map((card, index) => {
            const anchor = (card.link || "").startsWith("#") ? card.link.slice(1) : "";
            return (
              <Reveal
                key={`${card.title}-${index}`}
                as="article"
                delay={index * 80}
                className={`l4-card l4-card--${SIZES[index] || "small"}`}
              >
                <button
                  type="button"
                  className="l4-card__btn"
                  onClick={() => anchor && onNavigate(anchor)}
                >
                  <span className="l4-card__media">
                    {card.media_type === "video" && card.media_url ? (
                      <AmbientVideo src={card.media_url} poster={card.poster_url || ""} />
                    ) : card.media_url ? (
                      <img src={card.media_url} alt={card.alt || card.title} loading="lazy" />
                    ) : null}
                  </span>
                  <span className="l4-card__scrim" aria-hidden="true" />
                  <span className="l4-card__body">
                    <span className="l4-card__title">{card.title}</span>
                    <span className="l4-card__text">{card.description}</span>
                  </span>
                </button>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
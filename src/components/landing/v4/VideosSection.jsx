import React from "react";
import Reveal from "./Reveal";
import FeaturedVideo from "./FeaturedVideo";
import AmbientVideo from "@/components/landing/v3/AmbientVideo";

/** Vídeo destacado, rejilla de piezas y lista de servicios visuales. */
export default function VideosSection({ data }) {
  const items = (data.video_items || []).filter((item) => item && item.is_visible !== false);
  const services = (data.video_services || []).filter((s) => s && s.is_visible !== false);

  return (
    <section id="videos" className="l4-sec l4-videos">
      <div className="ccl-wrap">
        <Reveal className="l4-head">
          <p className="ccl-eyebrow">Videos</p>
          <h2 className="ccl-display ccl-h2">{data.videos_title}</h2>
          {data.videos_intro ? <p className="ccl-lead">{data.videos_intro}</p> : null}
        </Reveal>

        <Reveal className="l4-videos__feature" delay={80}>
          <FeaturedVideo
            src={data.video_featured_url}
            poster={data.video_featured_poster}
            title={data.video_featured_title}
            text={data.video_featured_text}
          />
        </Reveal>

        <div className="l4-videos__grid">
          {items.map((item, index) => (
            <Reveal
              key={`${item.title}-${index}`}
              as="article"
              delay={index * 80}
              className="l4-vcard"
            >
              <div className="l4-vcard__media">
                {item.media_type === "video" && item.media_url ? (
                  <AmbientVideo src={item.media_url} poster={item.poster_url || ""} />
                ) : item.media_url ? (
                  <img src={item.media_url} alt={item.alt || item.title} loading="lazy" />
                ) : null}
              </div>
              <div className="l4-vcard__body">
                <h3 className="l4-vcard__title">{item.title}</h3>
                {item.text ? <p className="l4-vcard__text">{item.text}</p> : null}
                {item.link ? (
                  <a
                    className="l4-vcard__link"
                    href={item.link}
                    target={item.link.startsWith("http") ? "_blank" : undefined}
                    rel="noreferrer"
                  >
                    Ver
                  </a>
                ) : null}
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal className="l4-videos__feature">
          {services.length ? (
            <ul className="l4-videos__services">
              {services.map((service) => (
                <li key={service.title} className="l4-videos__service">
                  <span className="l4-videos__service-title">{service.title}</span>
                  <span className="l4-videos__services-text">{service.text}</span>
                </li>
              ))}
            </ul>
          ) : null}
        </Reveal>
      </div>
    </section>
  );
}
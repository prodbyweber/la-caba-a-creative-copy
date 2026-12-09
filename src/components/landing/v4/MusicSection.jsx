import React from "react";
import Reveal from "./Reveal";

/** Lista editorial de la producción musical: número, título y una línea. */
export default function MusicSection({ data }) {
  const items = (data.music_items || []).filter((item) => item && item.is_visible !== false);

  return (
    <section id="musica" className="l4-sec l4-music">
      <div className="ccl-wrap">
        <Reveal className="l4-head">
          <p className="ccl-eyebrow">Música</p>
          <h2 className="ccl-display ccl-h2">{data.musica_title}</h2>
          <p className="ccl-lead">
            Grabación, producción y mezcla en un estudio de producción musical en Madrid.
          </p>
        </Reveal>

        <ol className="l4-music__list">
          {items.map((item, index) => (
            <Reveal
              key={`${item.title}-${index}`}
              as="li"
              delay={index * 80}
              className="l4-music__item"
            >
              <span className="l4-music__num">{item.num || String(index + 1).padStart(2, "0")}</span>

              <div className="l4-music__body">
                <h3 className="l4-music__title">{item.title}</h3>
                <p className="l4-music__text">{item.text}</p>
                {item.spotify_url ? (
                  <a
                    className="l4-music__link"
                    href={item.spotify_url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Escuchar en Spotify
                  </a>
                ) : null}
              </div>

              {item.media_url ? (
                <div className="l4-music__media">
                  {item.media_type === "audio" ? (
                    <audio src={item.media_url} controls preload="none" />
                  ) : (
                    <img src={item.media_url} alt="" loading="lazy" />
                  )}
                </div>
              ) : null}
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
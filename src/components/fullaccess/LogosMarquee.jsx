import React from "react";

const KNOWN = [
  { match: /jbl/i, name: "JBL" },
  { match: /wmusic|warner/i, name: "Warner Music Spain" },
  { match: /universal|umusic/i, name: "Universal Music" },
  { match: /garrix/i, name: "Martin Garrix Academy" },
];

const logoAlt = (url, index) => {
  const known = KNOWN.find((item) => item.match.test(url));
  return known ? `Logo de ${known.name}` : `Logo de una marca colaboradora (${index + 1})`;
};

/** Colaboraciones: carrusel continuo y lento, con los logos a color. */
export default function LogosMarquee({ logos = [], title = "Colaboraciones" }) {
  const list = Array.from(new Set((logos || []).filter(Boolean)));
  if (!list.length) return null;

  const row = (copy = false) =>
    list.map((url, index) => (
      <img
        key={`${copy ? "c" : "o"}-${url}-${index}`}
        className="fa-marquee__logo"
        src={url}
        alt={copy ? "" : logoAlt(url, index)}
        aria-hidden={copy ? "true" : undefined}
        loading="eager"
        draggable={false}
      />
    ));

  return (
    <section className="fa-brands2" id="colaboraciones" aria-labelledby="colaboraciones-title">
      <div className="fa-wrap">
        <h2 className="fa-display fa-brands2__title" id="colaboraciones-title">
          {title}
        </h2>
      </div>

      <div className="fa-marquee">
        <div className="fa-marquee__track">
          <div className="fa-marquee__set">{row()}</div>
          <div className="fa-marquee__set" aria-hidden="true">
            {row(true)}
          </div>
        </div>
      </div>
    </section>
  );
}
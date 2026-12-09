import React, { useRef } from "react";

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

/** Admite textos o fichas con url: siempre devuelve una lista de enlaces limpios. */
const cleanList = (logos) =>
  Array.from(
    new Set(
      (Array.isArray(logos) ? logos : [])
        .map((item) => (typeof item === "string" ? item : item?.url || ""))
        .map((url) => String(url || "").trim())
        .filter(Boolean)
    )
  );

/**
 * Colaboraciones: carrusel continuo. No se detiene nunca con el ratón:
 * solo cambia de velocidad o de sentido desde el panel.
 */
export default function LogosMarquee({
  logos = [],
  title = "Colaboraciones",
  speed = 40,
  direction = "left",
  logoSize = 72,
}) {
  const list = cleanList(logos);
  // Si la lista llega vacía en algún refresco, se mantiene la última buena:
  // la franja nunca se queda en blanco.
  const cache = useRef(list);
  if (list.length) cache.current = list;
  const items = list.length ? list : cache.current;
  if (!items.length) return null;

  const right = direction === "right";
  const style = {
    "--marquee-duration": `${Math.max(8, Number(speed) || 40)}s`,
    "--marquee-size": `${Math.max(24, Number(logoSize) || 72)}px`,
    "--marquee-from": right ? "-50%" : "0%",
    "--marquee-to": right ? "0%" : "-50%",
  };

  const row = (copy = false) =>
    items.map((url, index) => (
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

      <div className="fa-marquee" style={style}>
        <div className="fa-marquee__track">
          {/* Cuatro copias del set: el bucle nunca deja huecos ni se ve vacío. */}
          {[0, 1, 2, 3].map((copy) => (
            <div
              key={copy}
              className="fa-marquee__set"
              aria-hidden={copy > 0 ? "true" : undefined}
            >
              {row(copy > 0)}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
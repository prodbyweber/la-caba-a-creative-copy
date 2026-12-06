import React from "react";
import Reveal from "@/components/fullaccess/start/Reveal";
import { TRUST_STATS } from "@/lib/startVsl";

const KNOWN = [
  { match: /jbl/i, name: "JBL" },
  { match: /wmusic|warner/i, name: "Warner Music Spain" },
  { match: /universal/i, name: "Universal Music Spain" },
  { match: /garrix|academy/i, name: "Martin Garrix Academy" },
  { match: /redbull|red-bull/i, name: "Red Bull" },
];

const logoAlt = (url, index) => {
  const known = KNOWN.find((item) => item.match.test(url));
  return known ? `Logo de ${known.name}` : `Logo de una marca colaboradora (${index + 1})`;
};

/** Franja de confianza: logos pequeños y cifras en línea, en una sola fila fina. */
export default function TrustStrip({ logos = [] }) {
  const list = Array.from(new Set(logos.filter(Boolean)));

  return (
    <section className="vsl-trust" aria-label="Colaboraciones y trayectoria">
      <div className="fa-wrap vsl-trust__inner">
        {list.length ? (
          <ul className="vsl-trust__logos">
            {list.map((url, index) => (
              <li key={url}>
                <img
                  className="vsl-trust__logo"
                  src={url}
                  alt={logoAlt(url, index)}
                  loading="lazy"
                />
              </li>
            ))}
          </ul>
        ) : null}

        <Reveal as="p" className="vsl-trust__stats">
          {TRUST_STATS.map((item, index) => (
            <React.Fragment key={item}>
              {index > 0 ? <span className="vsl-trust__sep">·</span> : null}
              {item}
            </React.Fragment>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
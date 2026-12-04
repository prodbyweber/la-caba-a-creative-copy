import React from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { resolveLayout } from "@/lib/brandLogosLayout";

/** Nombres conocidos de los logos para que el alt sea descriptivo. */
const KNOWN = [
  { match: /jbl/i, name: "JBL" },
  { match: /wmusic|warner/i, name: "Warner Music Spain" },
];

const logoAlt = (url, index) => {
  const known = KNOWN.find((item) => item.match.test(url));
  return known ? `Logo de ${known.name}` : `Logo de una marca colaboradora (${index + 1})`;
};

/** Colaboraciones: logos colocados libremente en el área, con medidas propias en móvil. */
export default function BrandsStrip({ title = "Colaboraciones" }) {
  const { data: config } = useQuery({
    queryKey: ["landing-brand-logos"],
    queryFn: async () => {
      const configs = await base44.entities.LandingConfig.list();
      return configs[0] || null;
    },
    staleTime: 60000,
  });

  // Sin duplicados: cada logo se pinta una sola vez.
  const urls = Array.from(new Set((config?.brand_logos || []).filter(Boolean)));
  const items = resolveLayout(urls, config?.brand_logos_layout || []);

  if (!items.length) return null;

  return (
    <section className="fa-brands" aria-labelledby="colaboraciones-title">
      <div className="fa-wrap">
        <div className="fa-sec-head">
          <h2 className="fa-display fa-h2" id="colaboraciones-title">
            {title}
          </h2>
        </div>
      </div>

      <div className="fa-wrap">
        <div className="fa-brands__canvas">
          {items.map((item, index) => (
            <img
              key={item.url}
              className="fa-brands__logo"
              src={item.url}
              alt={logoAlt(item.url, index)}
              loading="lazy"
              draggable={false}
              style={{
                "--dx": `${item.d.x}`,
                "--dy": `${item.d.y}`,
                "--dw": `${item.d.w}`,
                "--bx": `${item.m.x}`,
                "--by": `${item.m.y}`,
                "--bw": `${item.m.w}`,
              }}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
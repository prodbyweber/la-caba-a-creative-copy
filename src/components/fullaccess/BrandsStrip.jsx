import React from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";

/** Nombres conocidos de los logos para que el alt sea descriptivo. */
const KNOWN = [
  { match: /jbl/i, name: "JBL" },
  { match: /wmusic|warner/i, name: "Warner Music Spain" },
];

const logoAlt = (url, index) => {
  const known = KNOWN.find((item) => item.match.test(url));
  return known ? `Logo de ${known.name}` : `Logo de una marca colaboradora (${index + 1})`;
};

/** Colaboraciones: una fila grande en escritorio y carrusel deslizable en móvil. */
export default function BrandsStrip({ title = "Colaboraciones" }) {
  const { data: logos = [] } = useQuery({
    queryKey: ["landing-brand-logos"],
    queryFn: async () => {
      const configs = await base44.entities.LandingConfig.list();
      return configs[0]?.brand_logos || [];
    },
    staleTime: 60000,
  });

  // Sin duplicados: cada logo se pinta una sola vez.
  const unique = Array.from(new Set(logos.filter(Boolean)));

  if (!unique.length) return null;

  return (
    <section className="fa-brands" aria-labelledby="colaboraciones-title">
      <div className="fa-wrap">
        <h2 className="fa-brands__label" id="colaboraciones-title">
          {title}
        </h2>
      </div>

      <div className="fa-brands__rail">
        {unique.map((logo, index) => (
          <div className="fa-brands__cell" key={logo}>
            <img src={logo} alt={logoAlt(logo, index)} loading="lazy" draggable={false} />
          </div>
        ))}
      </div>
    </section>
  );
}
import React from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";

// Alt descriptivo por marca: se busca una coincidencia en la URL del logo.
const ALT_RULES = [
  { match: "jbl", alt: "Logo de JBL" },
  { match: "wmusic", alt: "Logo de Warner Music Spain" },
  { match: "481455261", alt: "Logo de Universal Music Spain" },
  { match: "15d062d80", alt: "Logo de Melody Shack" },
];

const altFor = (url = "") =>
  ALT_RULES.find((rule) => url.toLowerCase().includes(rule.match))?.alt ||
  "Logo de marca colaboradora";

/** Logos de colaboraciones: una sola fila, sin carrusel duplicado. */
export default function BrandLogos3() {
  const { data: logos = [] } = useQuery({
    queryKey: ["landing-brand-logos"],
    queryFn: async () => {
      const configs = await base44.entities.LandingConfig.list();
      return configs[0]?.brand_logos || [];
    },
    staleTime: 60000,
  });

  if (!logos.length) return null;

  return (
    <div className="ccl-brands">
      <ul className="ccl-brands__grid">
        {logos.map((logo) => (
          <li className="ccl-brands__cell" key={logo}>
            <img src={logo} alt={altFor(logo)} loading="lazy" draggable={false} />
          </li>
        ))}
      </ul>
    </div>
  );
}
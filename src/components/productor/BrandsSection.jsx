import React from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";

/** Nombres de los logotipos que sirve la configuración de la marca. */
const LOGO_NAMES = ["JBL", "Warner Music Spain", "Universal Music Spain", "Melody Shack"];

/** Colaboraciones: fila única en escritorio y carrusel en móvil, sin duplicados. */
export default function BrandsSection() {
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
    <section className="p-brands" id="colaboraciones">
      <div className="fa-wrap">
        <h2 className="fa-display p-brands__title">Colaboraciones</h2>
      </div>

      <div className="p-brands__rail">
        {logos.map((logo, index) => {
          const name = LOGO_NAMES[index];
          return (
            <div className="p-brands__cell" key={`${logo}-${index}`}>
              <img
                src={logo}
                alt={name ? `Logo de ${name}` : "Logo de marca colaboradora"}
                loading="lazy"
                decoding="async"
                draggable={false}
              />
            </div>
          );
        })}
      </div>
    </section>
  );
}
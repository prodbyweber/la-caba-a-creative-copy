import React from "react";
import BrandLogos3 from "./BrandLogos3";

export default function BrandsSection({ section }) {
  return (
    <section className="ccl-snap ccl-snap--dark ccl-marcas" id="marcas">
      <div className="ccl-wrap ccl-snap__inner">
        <div className="ccl-marcas__head">
          {section?.eyebrow && <span className="ccl-eyebrow">{section.eyebrow}</span>}
          <h2 className="ccl-display ccl-h2">{section?.title || "Colaboraciones"}</h2>
        </div>

        <BrandLogos3 />
      </div>
    </section>
  );
}
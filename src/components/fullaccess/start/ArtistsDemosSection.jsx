import React from "react";
import Reveal from "@/components/fullaccess/start/Reveal";
import ArtistsCarousel from "@/components/fullaccess/ArtistsCarousel";
import DemoMasterRow from "@/components/fullaccess/DemoMasterRow";

/** Artistas + Demo & Master en una sola sección: una fila de artistas y las tarjetas debajo. */
export default function ArtistsDemosSection({ artists = [], demos = [], settings = {} }) {
  return (
    <section className="vsl-sec vsl-sec--clean vsl-sec--line" id="artistas">
      <div className="fa-wrap">
        <Reveal as="h2" className="fa-display fa-h2">
          Artistas que han confiado en mí
        </Reveal>
        <Reveal as="p" delay={80} className="vsl-sub">
          Del primer demo al master final
        </Reveal>
      </div>

      <Reveal delay={120}>
        <ArtistsCarousel artists={artists} settings={settings} headless />
      </Reveal>

      <div className="fa-wrap vsl-demos">
        <DemoMasterRow projects={demos} />
      </div>
    </section>
  );
}
import React from "react";
import ArtistsCarousel from "@/components/fullaccess/ArtistsCarousel";
import DemoMasterCard from "@/components/fullaccess/DemoMasterCard";

/**
 * Artistas que han confiado en mí: demo y master integrados en la misma
 * sección, con la retícula de artistas debajo.
 */
export default function ArtistsSection({ demos = [], artists = [], settings = {} }) {
  const list = demos.filter(
    (item) => item.is_visible !== false && item.demo_audio_url && item.master_audio_url
  );

  return (
    <section className="p-artists-sec" id="artistas">
      <div className="fa-wrap">
        <div className="p-artists__head">
          <h2 className="fa-display p-artists__title">Artistas que han confiado en mí</h2>
          <p className="p-artists__sub">Del primer demo al master final</p>
        </div>

        {list.length > 0 ? (
          <div className="p-demos">
            {list.map((item) => (
              <DemoMasterCard key={item.id || item.artist} demo={item} compact />
            ))}
          </div>
        ) : null}
      </div>

      <ArtistsCarousel
        artists={artists}
        settings={{ ...settings, artists_title: "Artistas que han confiado en mí" }}
      />
    </section>
  );
}
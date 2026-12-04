import React from "react";
import PodcastSection from "@/components/fullaccess/PodcastSection";

const BIO =
  "Cada canción cuenta una historia. Soy Santiago Weber, productor musical, compositor y artista radicado en Madrid. Trabajo el storytelling, el songwriting, la dirección creativa y la estrategia de lanzamiento. Mi especialidad es la música urbana y la fusión de géneros: afrobeat, pop, trap, R&B, house y reggaetón. Acompaño a cada artista desde la primera idea hasta el lanzamiento.";

/** Quién está detrás: bio con la foto de Santiago y, debajo, el podcast. */
export default function BehindSection({
  photoUrl,
  podcast,
  title = "Quién está detrás",
  bio = BIO,
}) {
  return (
    <section className="fa-block fa-behind" id="quien-esta-detras">
      <div className="fa-wrap">
        <div className="fa-sec-head">
          <h2 className="fa-display fa-h2">{title}</h2>
        </div>

        <div className="fa-behind__grid">
          <p className="fa-behind__p">{bio}</p>

          {photoUrl ? (
            <figure className="fa-behind__photo">
              <img
                src={photoUrl}
                alt="Santiago Weber, productor musical en Madrid"
                loading="lazy"
              />
            </figure>
          ) : null}
        </div>
      </div>

      <PodcastSection podcast={podcast} />
    </section>
  );
}
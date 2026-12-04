import React from "react";
import TestimonialCard from "@/components/fullaccess/TestimonialCard";

/** Experiencias que dejan huella: cada vídeo con su pie de artista y trabajo. */
export default function TestimonialsSection({ items = [], works = {} }) {
  const list = items.filter((item) => item.is_visible !== false && item.video_url);
  if (!list.length) return null;

  return (
    <section className="p-testis" id="experiencias">
      <div className="fa-wrap">
        <div className="p-testis__head">
          <h2 className="fa-display p-testis__title">Experiencias que dejan huella</h2>
          <p className="p-testis__sub">Lo que dicen los artistas</p>
        </div>

        <div className="p-testis__rail">
          {list.map((item) => (
            <figure className="p-tcard" key={item.id || item.video_url}>
              <TestimonialCard item={item} />
              <figcaption className="p-tcard__foot">
                <span className="p-tcard__name">{item.name}</span>
                {works[item.name] ? (
                  <span className="p-tcard__work">{works[item.name]}</span>
                ) : null}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
import React from "react";
import InterviewVideo from "@/components/fullaccess/InterviewVideo";
import Reveal from "@/components/fullaccess/Reveal";

const BIO =
  "Soy productor musical, artista y songwriter de Venezuela, radicado en Madrid. Mi especialidad es la música urbana y la fusión de géneros como afrobeat, pop, trap, R&B, house y reggaetón.";

/**
 * Quién soy: la bio, la entrevista y su pie editorial. Es la última sección
 * de la página, justo antes del pie legal.
 */
export default function BehindSection({
  podcast,
  title = "Quién soy",
  bio = BIO,
  credit = "JBL x Martin Garrix Academy",
}) {
  return (
    <section className="fa-block fa-behind fa-behind2" id="quien-soy">
      <div className="fa-wrap">
        <Reveal variant="title" className="fa-sec-head">
          <h2 className="fa-display fa-h2">{title}</h2>
        </Reveal>

        <Reveal delay={60}>
          <p className="fa-behind__p">{bio}</p>
        </Reveal>

        {podcast?.video_url ? (
          <Reveal delay={90} className="fa-behind__video">
            <InterviewVideo
              videoUrl={podcast.video_url}
              coverUrl={podcast.cover_url}
              title={podcast.title}
            />
          </Reveal>
        ) : null}

        {podcast?.video_url ? (
          <Reveal delay={120} className="fa-behind__caption">
            {podcast.title ? <h3 className="fa-behind__ctitle">{podcast.title}</h3> : null}
            {podcast.description ? <p className="fa-behind__ctext">{podcast.description}</p> : null}
            {credit ? <p className="fa-behind__credit">{credit}</p> : null}
          </Reveal>
        ) : null}
      </div>
    </section>
  );
}
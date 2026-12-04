import React from "react";

const CARDS = [
  {
    num: "01",
    title: "Producción musical",
    text: "Damos forma a tu sonido, de la idea a la canción terminada.",
    points: ["Dirección sonora", "Producción y songwriting", "Mezcla y master"],
  },
  {
    num: "02",
    title: "Producción audiovisual",
    text: "Imagen a la altura de tu música.",
    points: ["Videoclips", "Contenido", "Dirección visual"],
  },
  {
    num: "03",
    title: "Desarrollo de artistas",
    text: "Del sonido a la identidad visual: un catálogo con identidad y dirección para lanzarlo.",
    points: ["Identidad sonora", "Identidad visual", "Dirección de lanzamiento"],
  },
];

/** Qué hacemos: tres tarjetas numeradas con sus puntos de trabajo. */
export default function QueHacemos3({ section }) {
  return (
    <section className="ccl-snap ccl-snap--dark ccl-hacemos" id="que_hacemos">
      <div className="ccl-wrap ccl-snap__inner">
        {section?.eyebrow && <span className="ccl-eyebrow">{section.eyebrow}</span>}
        <h2 className="ccl-display ccl-h2" style={{ marginTop: 12 }}>
          {section?.title || "Qué hacemos"}
        </h2>

        <div className="ccl-hacemos__grid">
          {CARDS.map((card) => (
            <article className="ccl-hacemos__card" key={card.num}>
              <span className="ccl-hacemos__num">{card.num}</span>
              <h3 className="ccl-hacemos__title">{card.title}</h3>
              <p className="ccl-hacemos__text">{card.text}</p>
              <ul className="ccl-hacemos__points">
                {card.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
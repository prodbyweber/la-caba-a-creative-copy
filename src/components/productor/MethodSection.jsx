import React from "react";

export const METHOD_TITLE = "Cómo trabajo contigo";
export const METHOD_LEAD = "Tres etapas, de tu sonido a tu lanzamiento.";

export const METHOD_STAGES = [
  {
    num: "01",
    title: "Explorar. Encontramos tu sonido.",
    text: "Probamos ideas, géneros y referencias hasta definir una dirección que suene a ti.",
    items: ["Dirección sonora", "Beatmaking", "Instrumentales exclusivas"],
  },
  {
    num: "02",
    title: "Descubrir. Convertimos tus ideas en canciones.",
    text: "Sesiones uno a uno conmigo, en el estudio, para elegir qué canciones valen la pena y producirlas.",
    items: ["Producción", "Songwriting", "Flow Camp"],
    note: "Flow Camp: sesiones intensivas de composición y grabación para sacar varias canciones de golpe.",
  },
  {
    num: "03",
    title: "Lanzar. Te acompaño en cómo presentar tu música.",
    text: "",
    items: [
      "Estrategia de lanzamiento",
      "Posicionamiento",
      "Identidad visual y dirección artística",
      "Selección de canciones",
      "Planificación de lanzamientos",
    ],
  },
];

/** Cómo trabajo contigo: tres etapas, sin notas de inversión ni cierre repetido. */
export default function MethodSection() {
  return (
    <section className="p-method" id="metodo">
      <div className="fa-wrap">
        <div className="p-method__head">
          <h2 className="fa-display p-method__title">{METHOD_TITLE}</h2>
          <p className="p-method__lead">{METHOD_LEAD}</p>
        </div>

        <div className="p-method__grid">
          {METHOD_STAGES.map((stage) => (
            <article className="p-stage" key={stage.num}>
              <span className="p-stage__num">{stage.num}</span>
              <h3 className="p-stage__title">{stage.title}</h3>
              {stage.text ? <p className="p-stage__text">{stage.text}</p> : null}
              {stage.note ? <p className="p-stage__note">{stage.note}</p> : null}

              <div className="p-stage__chips">
                {stage.items.map((item) => (
                  <span className="p-chip" key={item}>
                    {item}
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
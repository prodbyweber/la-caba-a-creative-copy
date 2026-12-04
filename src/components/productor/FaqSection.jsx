import React, { useState } from "react";
import { Plus } from "lucide-react";

export const FAQ_ITEMS = [
  {
    q: "¿Necesito una canción terminada?",
    a: "No. Una idea o una nota de voz basta para empezar.",
  },
  {
    q: "¿Cómo eliges a los artistas?",
    a: "Escucho tu proyecto y conozco tu historia. Elijo a artistas que quieren desarrollar su carrera y están comprometidos con el proceso.",
  },
  {
    q: "¿Dónde está el estudio? ¿Puedo trabajar online?",
    a: "Mi estudio está en Madrid, en la zona de Suanzes. Trabajo con artistas de forma presencial y también remota, online.",
  },
  {
    q: "¿Cuánto dura el programa?",
    a: "90 días.",
  },
  {
    q: "¿Qué géneros trabajas?",
    a: "Música urbana y fusión de géneros: afrobeat, pop, trap, R&B, house y reggaetón.",
  },
  {
    q: "¿Garantizas resultados?",
    a: "No. Construyo contigo la dirección y te acompaño en el proceso; los resultados dependen del trabajo y de la audiencia.",
  },
];

/** Preguntas frecuentes: acordeón plegado por defecto. */
export default function FaqSection() {
  const [open, setOpen] = useState(null);

  return (
    <section className="p-faq" id="preguntas">
      <div className="fa-wrap">
        <h2 className="fa-display p-h2">Preguntas frecuentes</h2>

        <div className="p-faq__list">
          {FAQ_ITEMS.map((item, index) => {
            const expanded = open === index;
            return (
              <div className="p-faq__item" key={item.q}>
                <h3>
                  <button
                    type="button"
                    className="p-faq__q"
                    aria-expanded={expanded}
                    aria-controls={`faq-panel-${index}`}
                    id={`faq-question-${index}`}
                    onClick={() => setOpen(expanded ? null : index)}
                  >
                    <span>{item.q}</span>
                    <span className="p-faq__icon" aria-hidden="true">
                      <Plus size={14} />
                    </span>
                  </button>
                </h3>
                <div
                  className="p-faq__a"
                  id={`faq-panel-${index}`}
                  role="region"
                  aria-labelledby={`faq-question-${index}`}
                  hidden={!expanded}
                >
                  {item.a}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
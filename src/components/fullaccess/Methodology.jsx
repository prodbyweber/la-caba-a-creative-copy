import React from "react";
import MethodologyStage from "@/components/fullaccess/MethodologyStage";
import Reveal from "@/components/fullaccess/Reveal";
import { METHOD_STAGES } from "@/lib/methodologyStages";

/**
 * Mezcla el contenido editable desde el panel (FullAccessStage) con el diseño
 * de cada etapa: el texto y los chips vienen de la base de datos y la parte
 * visual (géneros, vídeo del estudio) se mantiene por el identificador.
 */
const buildStages = (saved = []) => {
  if (!saved.length) return METHOD_STAGES;
  return saved.map((stage, index) => {
    const design =
      METHOD_STAGES.find(
        (item) => item.key.toLowerCase() === String(stage.key || "").toLowerCase()
      ) ||
      METHOD_STAGES[index] ||
      {};
    return {
      ...design,
      num: stage.num || design.num || String(index + 1).padStart(2, "0"),
      title: stage.title || design.title,
      text: stage.text || design.text,
      items: stage.items?.length ? stage.items : design.items,
    };
  });
};

export default function Methodology({ settings = {}, stages = [] }) {
  const list = buildStages(stages);

  return (
    <section className="fa-method" id="metodologia">
      <div className="fa-wrap">
        <Reveal variant="title" className="fa-sec-head">
          <h2 className="fa-display fa-h2">{settings.method_title || "Cómo trabajo contigo"}</h2>
          {settings.method_subtitle ? <p className="fa-lead">{settings.method_subtitle}</p> : null}
        </Reveal>

        <Reveal className="fa-mstages">
          <span className="fa-mstages__line" aria-hidden="true" />

          {list.map((stage, index) => (
            <Reveal key={`${stage.num}-${index}`} delay={index * 80}>
              <MethodologyStage stage={stage} studioUrl={settings.studio_video_url} />
            </Reveal>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
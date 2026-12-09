import React from "react";
import { Field, MediaInput } from "./Fields";

/** Panel SEO: título, descripción, imagen social y notas de estructura. */
export default function SeoPanel({ draft, patch }) {
  const count = (draft.seo_description || "").length;

  return (
    <div className="grid gap-4">
      <Field
        label="Título de la página"
        value={draft.seo_title}
        onChange={(value) => patch({ seo_title: value })}
      />
      <div>
        <Field
          label="Meta descripción"
          value={draft.seo_description}
          multiline
          onChange={(value) => patch({ seo_description: value })}
        />
        <span className={`mt-1 block text-[11px] ${count > 155 ? "text-red-400" : "text-white/30"}`}>
          {count} / 155 caracteres
        </span>
      </div>
      <MediaInput
        label="Imagen al compartir (og:image)"
        value={draft.seo_og_image}
        onChange={(value) => patch({ seo_og_image: value })}
        accept="image/*"
      />
      <p className="text-[11px] leading-relaxed text-white/35">
        La URL canónica es https://cabanacreative.es. Los titulares (H2) y los textos alternativos de
        cada bloque se editan en la sección correspondiente.
      </p>
    </div>
  );
}
import React from "react";
import ItemsEditor from "./ItemsEditor";
import { Field, MediaInput, Select } from "./Fields";

/** Collage de servicios: titular, entradilla y tarjetas. */
export default function ServicesPanel({ draft, patch }) {
  return (
    <div className="grid gap-4">
      <Field
        label="H2 de la sección"
        value={draft.servicios_title}
        onChange={(value) => patch({ servicios_title: value })}
      />
      <Field
        label="Entradilla"
        multiline
        value={draft.servicios_intro}
        onChange={(value) => patch({ servicios_intro: value })}
      />

      <p className="text-[11px] leading-relaxed text-white/35">
        El primer elemento ocupa la tarjeta ancha, el segundo la alta de la derecha y el resto las
        pequeñas de abajo. Arrastra para cambiar el orden.
      </p>

      <ItemsEditor
        items={draft.service_cards}
        onChange={(items) => patch({ service_cards: items })}
        createItem={() => ({
          title: "",
          description: "",
          media_url: "",
          media_type: "image",
          poster_url: "",
          alt: "",
          link: "#musica",
          is_visible: true,
        })}
        labelOf={(item) => item.title || "Tarjeta"}
        addLabel="Añadir tarjeta"
        renderFields={(item, update) => (
          <>
            <Field label="Título" value={item.title} onChange={(v) => update({ title: v })} />
            <Field
              label="Descripción"
              multiline
              value={item.description}
              onChange={(v) => update({ description: v })}
            />
            <Select
              label="Tipo de fondo"
              value={item.media_type}
              onChange={(v) => update({ media_type: v })}
              options={[
                { value: "image", label: "Imagen" },
                { value: "video", label: "Vídeo en bucle" },
              ]}
            />
            <MediaInput label="Fondo" value={item.media_url} onChange={(v) => update({ media_url: v })} />
            <MediaInput
              label="Póster del vídeo"
              value={item.poster_url}
              onChange={(v) => update({ poster_url: v })}
              accept="image/*"
            />
            <Field
              label="Texto alternativo"
              value={item.alt}
              onChange={(v) => update({ alt: v })}
              hint="Describe la imagen para SEO y accesibilidad."
            />
            <Field
              label="Enlace al pulsar"
              value={item.link}
              onChange={(v) => update({ link: v })}
              hint="#musica, #videos, #estudio…"
            />
          </>
        )}
      />
    </div>
  );
}
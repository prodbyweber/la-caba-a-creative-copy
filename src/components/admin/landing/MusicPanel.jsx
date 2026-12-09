import React from "react";
import ItemsEditor from "./ItemsEditor";
import { Field, MediaInput, Select } from "./Fields";

/** Producción musical: titular y lista numerada. */
export default function MusicPanel({ draft, patch }) {
  return (
    <div className="grid gap-4">
      <Field
        label="H2 de la sección"
        value={draft.musica_title}
        onChange={(value) => patch({ musica_title: value })}
      />

      <ItemsEditor
        items={draft.music_items}
        onChange={(items) => patch({ music_items: items })}
        createItem={() => ({
          num: String((draft.music_items?.length || 0) + 1).padStart(2, "0"),
          title: "",
          text: "",
          media_url: "",
          media_type: "image",
          spotify_url: "",
          is_visible: true,
        })}
        labelOf={(item) => `${item.num || ""} · ${item.title || "Elemento"}`.trim()}
        addLabel="Añadir punto"
        renderFields={(item, update) => (
          <>
            <Field label="Número" value={item.num} onChange={(v) => update({ num: v })} />
            <Field label="Título" value={item.title} onChange={(v) => update({ title: v })} />
            <Field label="Una línea" multiline value={item.text} onChange={(v) => update({ text: v })} />
            <Select
              label="Apoyo visual"
              value={item.media_type}
              onChange={(v) => update({ media_type: v })}
              options={[
                { value: "image", label: "Imagen" },
                { value: "audio", label: "Audio" },
              ]}
            />
            <MediaInput
              label="Imagen o audio (opcional)"
              value={item.media_url}
              onChange={(v) => update({ media_url: v })}
            />
            <Field
              label="Enlace de Spotify (opcional)"
              value={item.spotify_url}
              onChange={(v) => update({ spotify_url: v })}
            />
          </>
        )}
      />
    </div>
  );
}
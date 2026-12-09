import React from "react";
import ItemsEditor from "./ItemsEditor";
import { Field, MediaInput, Select } from "./Fields";

/** Videoclips: destacado, rejilla y servicios visuales. */
export default function VideosPanel({ draft, patch }) {
  return (
    <div className="grid gap-4">
      <Field
        label="H2 de la sección"
        value={draft.videos_title}
        onChange={(value) => patch({ videos_title: value })}
      />
      <Field
        label="Entradilla"
        multiline
        value={draft.videos_intro}
        onChange={(value) => patch({ videos_intro: value })}
      />

      <div className="grid gap-3 rounded-xl border border-white/10 p-3">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/40">
          Vídeo destacado
        </p>
        <MediaInput
          label="Vídeo (mp4 / webm)"
          value={draft.video_featured_url}
          onChange={(value) => patch({ video_featured_url: value })}
        />
        <MediaInput
          label="Póster"
          value={draft.video_featured_poster}
          onChange={(value) => patch({ video_featured_poster: value })}
          accept="image/*"
        />
        <Field
          label="Título"
          value={draft.video_featured_title}
          onChange={(value) => patch({ video_featured_title: value })}
        />
        <Field
          label="Línea de apoyo"
          value={draft.video_featured_text}
          onChange={(value) => patch({ video_featured_text: value })}
        />
      </div>

      <ItemsEditor
        items={draft.video_items}
        onChange={(items) => patch({ video_items: items })}
        createItem={() => ({
          title: "",
          text: "",
          media_url: "",
          media_type: "image",
          poster_url: "",
          alt: "",
          link: "",
          is_visible: true,
        })}
        labelOf={(item) => item.title || "Pieza"}
        addLabel="Añadir pieza"
        renderFields={(item, update) => (
          <>
            <Field label="Título" value={item.title} onChange={(v) => update({ title: v })} />
            <Field label="Una línea" value={item.text} onChange={(v) => update({ text: v })} />
            <Select
              label="Tipo"
              value={item.media_type}
              onChange={(v) => update({ media_type: v })}
              options={[
                { value: "image", label: "Imagen" },
                { value: "video", label: "Vídeo en bucle" },
              ]}
            />
            <MediaInput label="Archivo" value={item.media_url} onChange={(v) => update({ media_url: v })} />
            <MediaInput
              label="Póster del vídeo"
              value={item.poster_url}
              onChange={(v) => update({ poster_url: v })}
              accept="image/*"
            />
            <Field label="Texto alternativo" value={item.alt} onChange={(v) => update({ alt: v })} />
            <Field
              label="Enlace (opcional)"
              value={item.link}
              onChange={(v) => update({ link: v })}
            />
          </>
        )}
      />

      <div>
        <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-white/40">
          Servicios visuales
        </p>
        <ItemsEditor
          items={draft.video_services}
          onChange={(items) => patch({ video_services: items })}
          createItem={() => ({ title: "", text: "", is_visible: true })}
          labelOf={(item) => item.title || "Servicio"}
          addLabel="Añadir servicio"
          renderFields={(item, update) => (
            <>
              <Field label="Título" value={item.title} onChange={(v) => update({ title: v })} />
              <Field label="Una línea" value={item.text} onChange={(v) => update({ text: v })} />
            </>
          )}
        />
      </div>
    </div>
  );
}
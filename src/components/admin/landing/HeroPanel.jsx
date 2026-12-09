import React from "react";
import ItemsEditor from "./ItemsEditor";
import { Field, MediaInput, Select } from "./Fields";

/** Textos del hero, botones y la lista de vídeos e imágenes de fondo. */
export default function HeroPanel({ draft, patch }) {
  return (
    <div className="grid gap-5">
      <Field
        label="Etiqueta sobre el titular"
        value={draft.hero_eyebrow}
        onChange={(value) => patch({ hero_eyebrow: value })}
      />
      <Field
        label="Subtítulo"
        multiline
        value={draft.hero_subtitle}
        onChange={(value) => patch({ hero_subtitle: value })}
      />
      <Field
        label="Frase bajo el titular"
        value={draft.hero_lead}
        onChange={(value) => patch({ hero_lead: value })}
      />

      <div className="grid gap-3 sm:grid-cols-2">
        <Field
          label="Botón principal"
          value={draft.hero_cta1_label}
          onChange={(value) => patch({ hero_cta1_label: value })}
        />
        <Field
          label="Enlace del botón principal"
          value={draft.hero_cta1_link}
          onChange={(value) => patch({ hero_cta1_link: value })}
          hint="/admision o #servicios"
        />
        <Field
          label="Botón secundario"
          value={draft.hero_cta2_label}
          onChange={(value) => patch({ hero_cta2_label: value })}
        />
        <Field
          label="Enlace del botón secundario"
          value={draft.hero_cta2_link}
          onChange={(value) => patch({ hero_cta2_link: value })}
          hint="/reservas o #servicios"
        />
      </div>

      <div>
        <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-white/40">
          Texto animado del titular
        </p>
        <ItemsEditor
          items={draft.hero_frames}
          onChange={(items) => patch({ hero_frames: items })}
          createItem={() => ({ top: "Todo comienza con", prefix: "tu", word: "canción.", hold_ms: 2000, is_visible: true })}
          labelOf={(item) => `${item.top || ""} ${item.prefix || ""} ${item.word || ""}`.trim() || "Cuadro"}
          addLabel="Añadir cuadro"
          renderFields={(item, update) => (
            <>
              <Field label="Primera línea" value={item.top} onChange={(v) => update({ top: v })} />
              <Field label="Palabra fija" value={item.prefix} onChange={(v) => update({ prefix: v })} />
              <Field label="Palabra destacada" value={item.word} onChange={(v) => update({ word: v })} />
              <Field
                label="Duración (ms)"
                value={String(item.hold_ms || "")}
                onChange={(v) => update({ hold_ms: Number(v) || 0 })}
              />
            </>
          )}
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <Field
          label="Cuadro final: línea"
          value={draft.hero_final_top}
          onChange={(value) => patch({ hero_final_top: value })}
        />
        <Field
          label="Cuadro final: palabra"
          value={draft.hero_final_word}
          onChange={(value) => patch({ hero_final_word: value })}
        />
        <Field
          label="Cuadro final (ms)"
          value={String(draft.hero_final_hold_ms || "")}
          onChange={(value) => patch({ hero_final_hold_ms: Number(value) || 0 })}
        />
      </div>

      <MediaInput
        label="Póster del hero (primer fotograma)"
        value={draft.hero_poster_url}
        onChange={(value) => patch({ hero_poster_url: value })}
        accept="image/*"
        hint="Es lo primero que se pinta: imagen ligera."
      />

      <div>
        <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-white/40">
          Vídeos e imágenes de fondo
        </p>
        <ItemsEditor
          items={draft.hero_media}
          onChange={(items) => patch({ hero_media: items })}
          createItem={() => ({ url: "", type: "video", poster_url: "", mobile_url: "", alt: "", is_visible: true })}
          labelOf={(item) => item.url?.split("/").pop() || "Sin archivo"}
          addLabel="Añadir vídeo o imagen"
          renderFields={(item, update) => (
            <>
              <Select
                label="Tipo"
                value={item.type}
                onChange={(value) => update({ type: value })}
                options={[
                  { value: "video", label: "Vídeo (mp4 / webm)" },
                  { value: "image", label: "Imagen" },
                ]}
              />
              <MediaInput
                label="Archivo"
                value={item.url}
                onChange={(value) => update({ url: value })}
              />
              <MediaInput
                label="Póster (primer fotograma)"
                value={item.poster_url}
                onChange={(value) => update({ poster_url: value })}
                accept="image/*"
              />
              <MediaInput
                label="Versión ligera para móvil"
                value={item.mobile_url}
                onChange={(value) => update({ mobile_url: value })}
                hint="Opcional: un archivo más pequeño que se carga solo en móvil."
              />
              <Field
                label="Texto alternativo"
                value={item.alt}
                onChange={(value) => update({ alt: value })}
              />
            </>
          )}
        />
      </div>
    </div>
  );
}
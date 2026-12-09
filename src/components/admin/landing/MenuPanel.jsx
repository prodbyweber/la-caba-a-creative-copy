import React from "react";
import ItemsEditor from "./ItemsEditor";
import { Field } from "./Fields";

/** Elementos del menú: texto y ancla a la sección. */
export default function MenuPanel({ draft, patch }) {
  return (
    <div className="grid gap-4">
      <ItemsEditor
        items={draft.menu_items}
        onChange={(items) => patch({ menu_items: items })}
        createItem={() => ({ label: "Nuevo", anchor: "musica", is_visible: true })}
        labelOf={(item) => item.label || "Sin texto"}
        addLabel="Añadir elemento"
        renderFields={(item, update) => (
          <>
            <Field label="Texto" value={item.label} onChange={(value) => update({ label: value })} />
            <Field
              label="Ancla"
              value={item.anchor}
              onChange={(value) => update({ anchor: value.replace(/^#/, "") })}
              hint="musica, videos, servicios, estudio o contacto"
            />
          </>
        )}
      />
    </div>
  );
}
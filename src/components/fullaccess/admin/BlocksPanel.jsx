import React, { useState } from "react";
import SortablePanel from "@/components/fullaccess/admin/SortablePanel";

const GROUPS = [
  {
    key: "suena",
    label: "¿Te suena?",
    description: "Los puntos del bloque de la izquierda. Añade, edita, borra y arrastra para ordenar.",
  },
  {
    key: "caracteristica",
    label: "Características",
    description: "Los elementos de la sección La Cabaña. El icono se elige por su nombre.",
  },
  {
    key: "cabana",
    label: "Con La Cabaña",
    description: "Los puntos del bloque de la derecha. Añade, edita, borra y arrastra para ordenar.",
  },
];

const FIELDS = [
  { key: "text", label: "Texto", type: "textarea", wide: true },
  { key: "icon", label: "Icono", hint: "compass · grid · users · layers · spark · mic · music · rocket" },
  { key: "is_visible", label: "Visible", type: "bool" },
];

export default function BlocksPanel() {
  const [group, setGroup] = useState("suena");
  const active = GROUPS.find((item) => item.key === group) || GROUPS[0];

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {GROUPS.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setGroup(item.key)}
            className={`rounded-md px-3 py-2 text-xs font-semibold transition ${
              group === item.key ? "bg-white text-black" : "text-zinc-400 hover:text-white"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="mt-5">
        <SortablePanel
          key={group}
          title={active.label}
          description={active.description}
          entity="StartBlock"
          filter={(item) => item.group === group}
          fixed={{ group }}
          defaults={{ text: "", group, order: 0, is_visible: true }}
          fields={FIELDS}
        />
      </div>
    </div>
  );
}
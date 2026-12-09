import React from "react";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import { GripVertical } from "lucide-react";
import { LANDING_SECTIONS } from "@/lib/landing4Defaults";

const LABELS = LANDING_SECTIONS.reduce((acc, item) => {
  acc[item.key] = item.label;
  return acc;
}, {});

/** Orden y visibilidad de los bloques de la landing. */
export default function SectionsPanel({ draft, patch }) {
  const hidden = draft.sections_hidden || [];
  const saved = (draft.sections_order || []).filter((key) => LABELS[key]);
  const missing = LANDING_SECTIONS.map((s) => s.key).filter((key) => !saved.includes(key));
  const list = [...saved, ...missing];

  const toggle = (key) => {
    const next = hidden.includes(key) ? hidden.filter((k) => k !== key) : [...hidden, key];
    patch({ sections_hidden: next });
  };

  const onDragEnd = (result) => {
    if (!result.destination) return;
    const next = Array.from(list);
    const [moved] = next.splice(result.source.index, 1);
    next.splice(result.destination.index, 0, moved);
    patch({ sections_order: next });
  };

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <Droppable droppableId="landing-sections">
        {(droppable) => (
          <div ref={droppable.innerRef} {...droppable.droppableProps} className="space-y-2">
            {list.map((key, index) => (
              <Draggable key={key} draggableId={`section-${key}`} index={index}>
                {(draggable) => (
                  <div
                    ref={draggable.innerRef}
                    {...draggable.draggableProps}
                    className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.02] px-2 py-2"
                  >
                    <span
                      {...draggable.dragHandleProps}
                      className="cursor-grab p-1 text-white/25 hover:text-white/60"
                      aria-label="Reordenar"
                    >
                      <GripVertical size={16} />
                    </span>
                    <span className="flex-1 text-sm text-white/80">{LABELS[key]}</span>
                    <button
                      type="button"
                      onClick={() => toggle(key)}
                      className={`rounded-full border px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] ${
                        hidden.includes(key)
                          ? "border-white/10 text-white/35"
                          : "border-[#ff5833]/50 bg-[#ff5833]/15 text-[#ff5833]"
                      }`}
                    >
                      {hidden.includes(key) ? "Oculta" : "Visible"}
                    </button>
                  </div>
                )}
              </Draggable>
            ))}
            {droppable.placeholder}
          </div>
        )}
      </Droppable>
    </DragDropContext>
  );
}
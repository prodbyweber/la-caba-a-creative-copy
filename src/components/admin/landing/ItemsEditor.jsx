import React, { useState } from "react";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import { GripVertical, Plus, Trash2, ChevronDown, Eye, EyeOff } from "lucide-react";

/**
 * Lista editable con arrastrar para ordenar, mostrar/ocultar y borrar.
 * Cada elemento se despliega para editar sus campos.
 */
export default function ItemsEditor({
  items = [],
  onChange,
  createItem,
  labelOf,
  renderFields,
  addLabel = "Añadir",
}) {
  const [open, setOpen] = useState(-1);
  const list = Array.isArray(items) ? items : [];

  const commit = (next) => onChange(next.map((item, index) => ({ ...item, order: index + 1 })));

  const update = (index, patch) => {
    const next = list.slice();
    next[index] = { ...next[index], ...patch };
    onChange(next);
  };

  const remove = (index) => {
    const next = list.filter((_, i) => i !== index);
    commit(next);
    setOpen(-1);
  };

  const add = () => {
    const next = [...list, { ...createItem(), order: list.length + 1 }];
    onChange(next);
    setOpen(next.length - 1);
  };

  const onDragEnd = (result) => {
    if (!result.destination) return;
    const next = Array.from(list);
    const [moved] = next.splice(result.source.index, 1);
    next.splice(result.destination.index, 0, moved);
    commit(next);
  };

  return (
    <div>
      <DragDropContext onDragEnd={onDragEnd}>
        <Droppable droppableId="landing-items">
          {(droppable) => (
            <div ref={droppable.innerRef} {...droppable.droppableProps} className="space-y-2">
              {list.map((item, index) => (
                <Draggable key={`item-${index}`} draggableId={`item-${index}`} index={index}>
                  {(draggable) => (
                    <div
                      ref={draggable.innerRef}
                      {...draggable.draggableProps}
                      className="rounded-xl border border-white/10 bg-white/[0.02]"
                    >
                      <div className="flex items-center gap-2 px-2 py-2">
                        <span
                          {...draggable.dragHandleProps}
                          className="cursor-grab p-1 text-white/25 hover:text-white/60"
                          aria-label="Reordenar"
                        >
                          <GripVertical size={16} />
                        </span>

                        <button
                          type="button"
                          className="flex-1 truncate text-left text-sm text-white/80"
                          onClick={() => setOpen(open === index ? -1 : index)}
                        >
                          {labelOf ? labelOf(item, index) : `Elemento ${index + 1}`}
                        </button>

                        <button
                          type="button"
                          onClick={() => update(index, { is_visible: item.is_visible === false })}
                          className="p-1.5 text-white/35 hover:text-white"
                          aria-label={item.is_visible === false ? "Mostrar" : "Ocultar"}
                        >
                          {item.is_visible === false ? <EyeOff size={15} /> : <Eye size={15} />}
                        </button>

                        <button
                          type="button"
                          onClick={() => remove(index)}
                          className="p-1.5 text-white/35 hover:text-red-400"
                          aria-label="Eliminar"
                        >
                          <Trash2 size={15} />
                        </button>

                        <button
                          type="button"
                          onClick={() => setOpen(open === index ? -1 : index)}
                          className="p-1.5 text-white/35 hover:text-white"
                          aria-label="Editar"
                        >
                          <ChevronDown
                            size={16}
                            className={open === index ? "rotate-180 transition-transform" : "transition-transform"}
                          />
                        </button>
                      </div>

                      {open === index ? (
                        <div className="grid gap-3 border-t border-white/5 p-3">
                          {renderFields(item, (patch) => update(index, patch))}
                        </div>
                      ) : null}
                    </div>
                  )}
                </Draggable>
              ))}
              {droppable.placeholder}
            </div>
          )}
        </Droppable>
      </DragDropContext>

      <button
        type="button"
        onClick={add}
        className="mt-2 inline-flex items-center gap-2 rounded-xl border border-dashed border-white/15 px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-white/50 hover:border-[#ff5833]/40 hover:text-white"
      >
        <Plus size={14} />
        {addLabel}
      </button>
    </div>
  );
}
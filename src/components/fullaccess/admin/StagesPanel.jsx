import React, { useEffect, useState } from "react";
import { Loader2, Plus, Save, Trash2 } from "lucide-react";
import { base44 } from "@/api/base44Client";

/** Editor de las tres etapas del programa: titular, texto y chips de servicio. */
export default function StagesPanel() {
  const [stages, setStages] = useState([]);
  const [drafts, setDrafts] = useState({});
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    (async () => {
      const list = await base44.entities.FullAccessStage.list("order");
      setStages(list || []);
      setLoading(false);
    })();
  }, []);

  const change = (id, key, value) =>
    setStages((prev) => prev.map((item) => (item.id === id ? { ...item, [key]: value } : item)));

  const changeChip = (id, index, value) => {
    const stage = stages.find((item) => item.id === id);
    const items = [...(stage.items || [])];
    items[index] = value;
    change(id, "items", items);
  };

  const removeChip = (id, index) => {
    const stage = stages.find((item) => item.id === id);
    change(id, "items", (stage.items || []).filter((_, i) => i !== index));
  };

  const addChip = (id) => {
    const value = (drafts[id] || "").trim();
    if (!value) return;
    const stage = stages.find((item) => item.id === id);
    change(id, "items", [...(stage.items || []), value]);
    setDrafts((prev) => ({ ...prev, [id]: "" }));
  };

  const save = async (stage) => {
    setBusyId(stage.id);
    await base44.entities.FullAccessStage.update(stage.id, {
      num: stage.num,
      title: stage.title,
      text: stage.text,
      items: (stage.items || []).map((item) => item.trim()).filter(Boolean),
    });
    setBusyId(null);
  };

  if (loading) {
    return (
      <p className="flex items-center gap-2 text-sm text-zinc-400">
        <Loader2 size={14} className="animate-spin" /> Cargando...
      </p>
    );
  }

  return (
    <div>
      <h2 className="text-lg font-semibold text-white">Las tres etapas del programa</h2>
      <p className="mt-1 text-xs text-zinc-500">
        Edita el titular y el texto de cada tarjeta y gestiona sus chips de servicio.
      </p>

      <div className="mt-5 space-y-4">
        {stages.map((stage) => (
          <div key={stage.id} className="rounded-lg border border-white/10 bg-[#111112] p-4">
            <div className="grid gap-3 sm:grid-cols-[90px_1fr]">
              <label>
                <span className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-500">
                  Número
                </span>
                <input
                  value={stage.num ?? ""}
                  onChange={(e) => change(stage.id, "num", e.target.value)}
                  className="w-full rounded-md border border-white/10 bg-black/40 px-3 py-2 text-sm text-white outline-none focus:border-[#ff5833]"
                />
              </label>
              <label>
                <span className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-500">
                  Titular
                </span>
                <input
                  value={stage.title ?? ""}
                  onChange={(e) => change(stage.id, "title", e.target.value)}
                  className="w-full rounded-md border border-white/10 bg-black/40 px-3 py-2 text-sm text-white outline-none focus:border-[#ff5833]"
                />
              </label>
            </div>

            <label className="mt-3 block">
              <span className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-500">
                Descripción
              </span>
              <textarea
                rows={3}
                value={stage.text ?? ""}
                onChange={(e) => change(stage.id, "text", e.target.value)}
                className="w-full rounded-md border border-white/10 bg-black/40 px-3 py-2 text-sm text-white outline-none focus:border-[#ff5833]"
              />
            </label>

            <div className="mt-3">
              <span className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-500">
                Chips de servicio
              </span>
              <div className="space-y-2">
                {(stage.items || []).map((item, index) => (
                  <div key={`${stage.id}-${index}`} className="flex items-center gap-2">
                    <input
                      value={item}
                      onChange={(e) => changeChip(stage.id, index, e.target.value)}
                      className="w-full rounded-md border border-white/10 bg-black/40 px-3 py-2 text-sm text-white outline-none focus:border-[#ff5833]"
                    />
                    <button
                      type="button"
                      onClick={() => removeChip(stage.id, index)}
                      aria-label={`Eliminar ${item}`}
                      className="shrink-0 rounded-md border border-white/10 p-2 text-zinc-400 hover:text-white"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))}
              </div>

              <div className="mt-2 flex items-center gap-2">
                <input
                  value={drafts[stage.id] || ""}
                  onChange={(e) =>
                    setDrafts((prev) => ({ ...prev, [stage.id]: e.target.value }))
                  }
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addChip(stage.id);
                    }
                  }}
                  placeholder="Nuevo chip"
                  className="w-full rounded-md border border-dashed border-white/15 bg-black/40 px-3 py-2 text-sm text-white outline-none focus:border-[#ff5833]"
                />
                <button
                  type="button"
                  onClick={() => addChip(stage.id)}
                  className="inline-flex shrink-0 items-center gap-1 rounded-md bg-[#ff5833] px-3 py-2 text-xs font-semibold text-white"
                >
                  <Plus size={13} /> Añadir
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={() => save(stage)}
              disabled={busyId === stage.id}
              className="mt-4 inline-flex items-center gap-2 rounded-md bg-white px-3 py-2 text-xs font-semibold text-black"
            >
              {busyId === stage.id ? (
                <Loader2 size={13} className="animate-spin" />
              ) : (
                <Save size={13} />
              )}
              Guardar etapa
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
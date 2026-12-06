import React, { useEffect, useState } from "react";
import { ArrowDown, ArrowUp, Loader2, Plus, Save, Trash2 } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import MediaField from "@/components/fullaccess/admin/MediaField";

const EMPTY = {
  brands_title: "Colaboraciones",
  collab_speed: 40,
  collab_direction: "left",
  collab_logo_size: 72,
  collab_logos: [],
};

/** Colaboraciones: título, logos, tamaño, velocidad y sentido del carrusel. */
export default function CollabsPanel() {
  const queryClient = useQueryClient();
  const [settings, setSettings] = useState(EMPTY);
  const [recordId, setRecordId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      const list = await base44.entities.FullAccessSettings.list("-created_date", 1);
      if (list?.[0]) {
        setRecordId(list[0].id);
        setSettings({ ...EMPTY, ...list[0] });
      }
      setLoading(false);
    })();
  }, []);

  const logos = settings.collab_logos || [];

  const setLogo = (index, url) => {
    const next = [...logos];
    next[index] = url;
    setSettings({ ...settings, collab_logos: next });
  };

  const moveLogo = (index, delta) => {
    const target = index + delta;
    if (target < 0 || target >= logos.length) return;
    const next = [...logos];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    setSettings({ ...settings, collab_logos: next });
  };

  const removeLogo = (index) => {
    setSettings({ ...settings, collab_logos: logos.filter((_, i) => i !== index) });
  };

  const addLogo = () => {
    setSettings({ ...settings, collab_logos: [...logos, ""] });
  };

  const save = async () => {
    setSaving(true);
    const payload = {
      brands_title: settings.brands_title,
      collab_speed: Number(settings.collab_speed) || 40,
      collab_direction: settings.collab_direction || "left",
      collab_logo_size: Number(settings.collab_logo_size) || 72,
      collab_logos: logos.filter(Boolean),
    };
    if (recordId) {
      await base44.entities.FullAccessSettings.update(recordId, payload);
    } else {
      const created = await base44.entities.FullAccessSettings.create(payload);
      setRecordId(created.id);
    }
    queryClient.invalidateQueries({ queryKey: ["full-access-content"] });
    setSaving(false);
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
      <h2 className="text-lg font-semibold text-white">Colaboraciones</h2>
      <p className="mt-1 text-xs text-zinc-500">
        Título, logos, tamaño, velocidad y sentido del carrusel. El carrusel nunca se detiene.
      </p>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <label className="sm:col-span-2">
          <span className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-500">
            Título de la sección
          </span>
          <input
            type="text"
            value={settings.brands_title ?? ""}
            onChange={(event) => setSettings({ ...settings, brands_title: event.target.value })}
            className="w-full rounded-md border border-white/10 bg-black/40 px-3 py-2 text-sm text-white outline-none focus:border-[#ff5833]"
          />
        </label>

        <label>
          <span className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-500">
            Altura de cada logo (px)
          </span>
          <input
            type="number"
            value={settings.collab_logo_size ?? 72}
            onChange={(event) =>
              setSettings({ ...settings, collab_logo_size: Number(event.target.value) })
            }
            className="w-full rounded-md border border-white/10 bg-black/40 px-3 py-2 text-sm text-white outline-none focus:border-[#ff5833]"
          />
        </label>

        <label>
          <span className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-500">
            Segundos por vuelta
          </span>
          <input
            type="number"
            value={settings.collab_speed ?? 40}
            onChange={(event) =>
              setSettings({ ...settings, collab_speed: Number(event.target.value) })
            }
            className="w-full rounded-md border border-white/10 bg-black/40 px-3 py-2 text-sm text-white outline-none focus:border-[#ff5833]"
          />
        </label>

        <label className="sm:col-span-2">
          <span className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-500">
            Sentido
          </span>
          <select
            value={settings.collab_direction || "left"}
            onChange={(event) => setSettings({ ...settings, collab_direction: event.target.value })}
            className="w-full rounded-md border border-white/10 bg-black/40 px-3 py-2 text-sm text-white outline-none focus:border-[#ff5833]"
          >
            <option value="left">Hacia la izquierda</option>
            <option value="right">Hacia la derecha</option>
          </select>
        </label>
      </div>

      <div className="mt-7 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-white">Logos ({logos.length})</h3>
        <button
          type="button"
          onClick={addLogo}
          className="inline-flex items-center gap-2 rounded-md border border-white/10 px-3 py-2 text-xs font-semibold text-zinc-300 hover:border-[#ff5833]"
        >
          <Plus size={14} /> Añadir logo
        </button>
      </div>

      <div className="mt-3 space-y-2">
        {logos.map((url, index) => (
          <div
            key={`logo-${index}`}
            className="flex items-center gap-2 rounded-lg border border-white/10 bg-[#111112] p-3"
          >
            <span className="w-5 shrink-0 text-[10px] text-zinc-500">{index + 1}</span>
            <div className="min-w-0 flex-1">
              <MediaField
                value={url}
                onChange={(next) => setLogo(index, next)}
                accept="image/*"
                hint="URL del logo o sube un archivo"
              />
            </div>
            <button
              type="button"
              onClick={() => moveLogo(index, -1)}
              className="rounded-md border border-white/10 p-2 text-zinc-400 hover:text-white"
              aria-label="Subir"
            >
              <ArrowUp size={13} />
            </button>
            <button
              type="button"
              onClick={() => moveLogo(index, 1)}
              className="rounded-md border border-white/10 p-2 text-zinc-400 hover:text-white"
              aria-label="Bajar"
            >
              <ArrowDown size={13} />
            </button>
            <button
              type="button"
              onClick={() => removeLogo(index)}
              className="rounded-md border border-white/10 p-2 text-zinc-400 hover:border-red-500/50 hover:text-red-400"
              aria-label="Eliminar"
            >
              <Trash2 size={13} />
            </button>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={save}
        disabled={saving}
        className="mt-6 inline-flex items-center gap-2 rounded-md bg-[#ff5833] px-4 py-2 text-xs font-semibold text-white"
      >
        {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
        Guardar colaboraciones
      </button>
    </div>
  );
}
import React, { useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ImagePlus,
  Loader2,
  Monitor,
  RotateCcw,
  Save,
  Smartphone,
  Trash2,
  Upload,
} from "lucide-react";
import { base44 } from "@/api/base44Client";
import { BRAND_CANVAS, flattenLayout, resolveLayout } from "@/lib/brandLogosLayout";

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const round = (value) => Math.round(value * 10) / 10;

const NEW_POSITION = {
  d: { x: 50, y: 50, w: 21 },
  m: { x: 50, y: 50, w: 34 },
};

/** Editor visual: sube, ordena, elimina y coloca cada logo con medidas propias por dispositivo. */
export default function BrandsLayoutEditor() {
  const [config, setConfig] = useState(null);
  const [items, setItems] = useState([]);
  const [device, setDevice] = useState("desktop");
  const [selected, setSelected] = useState(0);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);

  const canvasRef = useRef(null);
  const dragRef = useRef(null);

  useEffect(() => {
    (async () => {
      const configs = await base44.entities.LandingConfig.list();
      const cfg = configs[0] || null;
      const urls = Array.from(new Set((cfg?.brand_logos || []).filter(Boolean)));
      setConfig(cfg);
      setItems(resolveLayout(urls, cfg?.brand_logos_layout || []));
      setLoading(false);
    })();
  }, []);

  const key = device === "desktop" ? "d" : "m";

  const patch = (index, values) =>
    setItems((prev) =>
      prev.map((item, i) =>
        i === index ? { ...item, [key]: { ...item[key], ...values } } : item,
      ),
    );

  const uploadFile = async (file) => {
    const { file_url } = await base44.integrations.Core.UploadPublicFile({ file });
    return file_url;
  };

  const addLogos = async (files) => {
    const list = Array.from(files || []);
    if (!list.length) return;
    setBusy(true);
    const urls = [];
    for (const file of list) urls.push(await uploadFile(file));
    setSelected(items.length);
    setItems((prev) => [
      ...prev,
      ...urls.map((url) => ({ url, d: { ...NEW_POSITION.d }, m: { ...NEW_POSITION.m } })),
    ]);
    setBusy(false);
    setDone(false);
  };

  const replaceLogo = async (index, file) => {
    if (!file) return;
    setBusy(true);
    const url = await uploadFile(file);
    setItems((prev) => prev.map((item, i) => (i === index ? { ...item, url } : item)));
    setBusy(false);
    setDone(false);
  };

  const removeLogo = (index) => {
    setItems((prev) => prev.filter((_, i) => i !== index));
    setSelected((prev) => clamp(prev > index ? prev - 1 : prev, 0, Math.max(items.length - 2, 0)));
    setDone(false);
  };

  const moveLogo = (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= items.length) return;
    setItems((prev) => {
      const next = [...prev];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
    setSelected(target);
    setDone(false);
  };

  const startDrag = (event, index, mode) => {
    event.preventDefault();
    event.stopPropagation();
    setSelected(index);
    setDone(false);
    dragRef.current = { index, mode };
    event.currentTarget.setPointerCapture?.(event.pointerId);
  };

  const handleMove = (event) => {
    const drag = dragRef.current;
    const canvas = canvasRef.current;
    if (!drag || !canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    const current = items[drag.index]?.[key];
    if (!current) return;

    if (drag.mode === "move") {
      patch(drag.index, { x: round(clamp(x, 0, 100)), y: round(clamp(y, 0, 100)) });
    } else {
      patch(drag.index, { w: round(clamp(Math.abs(x - current.x) * 2, 4, 100)) });
    }
  };

  const endDrag = () => {
    dragRef.current = null;
  };

  const reset = () => {
    setItems(resolveLayout(items.map((item) => item.url), []));
    setDone(false);
  };

  const save = async () => {
    setSaving(true);
    const payload = {
      brand_logos: items.map((item) => item.url),
      brand_logos_layout: flattenLayout(items),
    };
    if (config?.id) {
      await base44.entities.LandingConfig.update(config.id, payload);
    } else {
      const created = await base44.entities.LandingConfig.create(payload);
      setConfig(created);
    }
    setSaving(false);
    setDone(true);
  };

  if (loading) {
    return (
      <p className="flex items-center gap-2 text-sm text-zinc-400">
        <Loader2 size={14} className="animate-spin" /> Cargando...
      </p>
    );
  }

  const active = items[selected];

  return (
    <div>
      <h2 className="text-lg font-semibold text-white">Logos de marcas colaboradoras</h2>
      <p className="mt-1 text-xs text-zinc-500">
        Sube los logos, ordénalos y colócalos a tu gusto. Arrastra cada logo para moverlo y usa el
        punto naranja de la esquina para ampliarlo. Móvil y escritorio se guardan por separado.
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-white px-3 py-2 text-xs font-semibold text-black">
          {busy ? <Loader2 size={13} className="animate-spin" /> : <Upload size={13} />}
          Subir logos
          <input
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(event) => {
              addLogos(event.target.files);
              event.target.value = "";
            }}
          />
        </label>

        <button
          type="button"
          onClick={() => setDevice("desktop")}
          className={`inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-xs font-semibold ${
            device === "desktop" ? "bg-white text-black" : "border border-white/10 text-zinc-300"
          }`}
        >
          <Monitor size={13} /> Escritorio
        </button>
        <button
          type="button"
          onClick={() => setDevice("mobile")}
          className={`inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-xs font-semibold ${
            device === "mobile" ? "bg-white text-black" : "border border-white/10 text-zinc-300"
          }`}
        >
          <Smartphone size={13} /> Móvil
        </button>
        <button
          type="button"
          onClick={reset}
          className="ml-auto inline-flex items-center gap-1.5 rounded-md border border-white/10 px-3 py-2 text-xs text-zinc-300 hover:text-white"
        >
          <RotateCcw size={13} /> Restablecer
        </button>
        <button
          type="button"
          onClick={save}
          disabled={saving}
          className="inline-flex items-center gap-1.5 rounded-md bg-[#ff5833] px-3 py-2 text-xs font-semibold text-white disabled:opacity-60"
        >
          {saving ? <Loader2 size={13} className="animate-spin" /> : <Save size={13} />}
          Guardar
        </button>
      </div>

      {done && <p className="mt-2 text-xs text-emerald-400">Guardado.</p>}

      {items.length === 0 ? (
        <p className="mt-6 rounded-lg border border-dashed border-white/15 p-6 text-center text-sm text-zinc-500">
          Todavía no hay logos. Sube los primeros con el botón de arriba.
        </p>
      ) : (
        <>
          <div
            ref={canvasRef}
            onPointerMove={handleMove}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            className="relative mt-4 touch-none overflow-hidden rounded-xl border border-white/10 bg-black"
            style={{
              height: device === "mobile" ? BRAND_CANVAS.mobile : BRAND_CANVAS.desktop,
              maxWidth: device === "mobile" ? 375 : "100%",
              margin: device === "mobile" ? "16px auto 0" : "16px 0 0",
            }}
          >
            {items.map((item, index) => {
              const pos = item[key];
              return (
                <div
                  key={`${item.url}-${index}`}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 ${
                    selected === index ? "outline outline-1 outline-offset-4 outline-[#ff5833]" : ""
                  }`}
                  style={{ left: `${pos.x}%`, top: `${pos.y}%`, width: `${pos.w}%` }}
                >
                  <img
                    src={item.url}
                    alt=""
                    draggable={false}
                    onPointerDown={(event) => startDrag(event, index, "move")}
                    className="w-full cursor-move select-none"
                  />
                  <span
                    onPointerDown={(event) => startDrag(event, index, "resize")}
                    className="absolute -bottom-2 -right-2 h-4 w-4 cursor-nwse-resize rounded-sm bg-[#ff5833]"
                  />
                </div>
              );
            })}
          </div>

          {active && (
            <div className="mt-4 flex flex-wrap items-center gap-3 rounded-lg border border-white/10 bg-[#111112] p-3">
              <span className="text-xs text-zinc-400">Logo {selected + 1}</span>
              <input
                type="range"
                min={4}
                max={100}
                step={0.5}
                value={active[key].w}
                onChange={(event) => patch(selected, { w: Number(event.target.value) })}
                className="h-1 min-w-[140px] flex-1 accent-[#ff5833]"
              />
              <span className="w-12 text-right text-xs tabular-nums text-white">
                {Math.round(active[key].w)}%
              </span>
            </div>
          )}

          <ul className="mt-4 space-y-2">
            {items.map((item, index) => (
              <li
                key={`${item.url}-row-${index}`}
                className={`flex items-center gap-3 rounded-lg border p-2 ${
                  selected === index
                    ? "border-[#ff5833] bg-[#1a1210]"
                    : "border-white/10 bg-[#111112]"
                }`}
              >
                <button
                  type="button"
                  onClick={() => setSelected(index)}
                  className="flex h-10 w-16 shrink-0 items-center justify-center rounded bg-black/50 p-1"
                >
                  <img src={item.url} alt="" className="max-h-8 w-full object-contain" />
                </button>
                <span className="min-w-0 flex-1 truncate text-[11px] text-zinc-500">
                  {item.url.split("/").pop()}
                </span>

                <button
                  type="button"
                  onClick={() => moveLogo(index, -1)}
                  disabled={index === 0}
                  aria-label="Subir"
                  className="rounded border border-white/10 p-1.5 text-zinc-400 disabled:opacity-30"
                >
                  <ArrowUp size={13} />
                </button>
                <button
                  type="button"
                  onClick={() => moveLogo(index, 1)}
                  disabled={index === items.length - 1}
                  aria-label="Bajar"
                  className="rounded border border-white/10 p-1.5 text-zinc-400 disabled:opacity-30"
                >
                  <ArrowDown size={13} />
                </button>

                <label
                  aria-label="Cambiar imagen"
                  className="cursor-pointer rounded border border-white/10 p-1.5 text-zinc-400 hover:text-white"
                >
                  <ImagePlus size={13} />
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(event) => {
                      replaceLogo(index, event.target.files?.[0]);
                      event.target.value = "";
                    }}
                  />
                </label>

                <button
                  type="button"
                  onClick={() => removeLogo(index)}
                  aria-label="Eliminar logo"
                  className="rounded border border-white/10 p-1.5 text-zinc-400 hover:text-red-400"
                >
                  <Trash2 size={13} />
                </button>
              </li>
            ))}
          </ul>

          <p className="mt-3 text-[11px] text-zinc-500">
            El orden de la lista decide qué logo queda por encima cuando se superponen. Recuerda
            pulsar Guardar.
          </p>
        </>
      )}
    </div>
  );
}
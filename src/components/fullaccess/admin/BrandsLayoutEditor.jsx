import React, { useEffect, useRef, useState } from "react";
import { Loader2, Monitor, RotateCcw, Save, Smartphone } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { BRAND_CANVAS, defaultPositions, flattenLayout, resolveLayout } from "@/lib/brandLogosLayout";

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const round = (value) => Math.round(value * 10) / 10;

/** Editor visual: arrastra y amplía cada logo, con medidas propias en móvil y escritorio. */
export default function BrandsLayoutEditor() {
  const [config, setConfig] = useState(null);
  const [items, setItems] = useState([]);
  const [device, setDevice] = useState("desktop");
  const [selected, setSelected] = useState(0);
  const [loading, setLoading] = useState(true);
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
    const urls = items.map((item) => item.url);
    setItems(resolveLayout(urls, []));
    setDone(false);
  };

  const save = async () => {
    if (!config?.id) return;
    setSaving(true);
    await base44.entities.LandingConfig.update(config.id, {
      brand_logos_layout: flattenLayout(items),
    });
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

  if (!items.length) {
    return (
      <p className="text-sm text-zinc-400">
        Todavía no hay logos. Añádelos primero en el editor de la landing.
      </p>
    );
  }

  const active = items[selected] || items[0];

  return (
    <div>
      <h2 className="text-lg font-semibold text-white">Logos de marcas colaboradoras</h2>
      <p className="mt-1 text-xs text-zinc-500">
        Arrastra cada logo para moverlo y usa el punto naranja de la esquina para ampliarlo o
        reducirlo. Móvil y escritorio se guardan por separado.
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-2">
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
              key={item.url}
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

      <div className="mt-4 flex flex-wrap items-center gap-3 rounded-lg border border-white/10 bg-[#111112] p-3">
        <span className="text-xs text-zinc-400">Logo {selected + 1}</span>
        <input
          type="range"
          min={4}
          max={100}
          step={0.5}
          value={active[key].w}
          onChange={(event) => patch(selected, { w: Number(event.target.value) })}
          className="h-1 flex-1 min-w-[140px] accent-[#ff5833]"
        />
        <span className="w-12 text-right text-xs tabular-nums text-white">
          {Math.round(active[key].w)}%
        </span>
      </div>
    </div>
  );
}
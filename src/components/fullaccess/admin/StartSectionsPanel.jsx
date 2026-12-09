import React, { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Eye, EyeOff, Loader2, Lock } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { START_SECTIONS, normalizeHiddenSections } from "@/lib/startSections";

/** Oculta o vuelve a mostrar cada sección de /start. */
export default function StartSectionsPanel() {
  const queryClient = useQueryClient();
  const [hidden, setHidden] = useState(null);
  const [recordId, setRecordId] = useState(null);
  const [status, setStatus] = useState("idle");

  useEffect(() => {
    let alive = true;
    (async () => {
      const list = await base44.entities.FullAccessSettings.list("-created_date", 1);
      if (!alive) return;
      const saved = list?.[0];
      if (saved) setRecordId(saved.id);
      setHidden(normalizeHiddenSections(saved?.hidden_sections));
    })();
    return () => {
      alive = false;
    };
  }, []);

  const persist = async (next) => {
    setStatus("saving");
    try {
      if (recordId) {
        await base44.entities.FullAccessSettings.update(recordId, { hidden_sections: next });
      } else {
        const created = await base44.entities.FullAccessSettings.create({ hidden_sections: next });
        setRecordId(created.id);
      }
      queryClient.invalidateQueries({ queryKey: ["full-access-content"] });
      setStatus("saved");
    } catch (error) {
      setStatus("error");
    }
  };

  const toggle = (key) => {
    const next = hidden.includes(key) ? hidden.filter((item) => item !== key) : [...hidden, key];
    setHidden(next);
    persist(next);
  };

  if (!hidden) {
    return (
      <p className="flex items-center gap-2 text-sm text-zinc-400">
        <Loader2 size={14} className="animate-spin" /> Cargando secciones...
      </p>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="text-lg font-semibold">Secciones de Start</h2>
          <p className="mt-1 max-w-xl text-xs leading-relaxed text-zinc-400">
            Oculta una sección y desaparece de la página: el resto sube y la web se recoloca sin
            dejar huecos. Puedes mostrarla de nuevo cuando quieras.
          </p>
        </div>
        <span
          className={`text-[11px] font-semibold uppercase tracking-[0.12em] ${
            status === "error"
              ? "text-red-400"
              : status === "saved"
                ? "text-emerald-400"
                : "text-zinc-500"
          }`}
        >
          {status === "saving"
            ? "Guardando..."
            : status === "saved"
              ? "Guardado"
              : status === "error"
                ? "No se guardó"
                : ""}
        </span>
      </div>

      <div className="mt-5 rounded-lg border border-white/10 bg-white/[0.02] p-2">
        <div className="flex h-[64px] items-center gap-2.5 rounded-md border border-white/5 bg-white/[0.03] px-2.5 sm:px-3">
          <span className="grid h-10 w-7 shrink-0 place-items-center text-zinc-600">
            <Lock size={13} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] font-semibold text-white">Portada y VSL</p>
            <p className="truncate text-[11px] text-zinc-500">Fija al inicio de la página.</p>
          </div>
        </div>

        <div className="mt-2 flex flex-col gap-2">
          {START_SECTIONS.map((section) => {
            const isHidden = hidden.includes(section.key);
            return (
              <div
                key={section.key}
                className="flex h-[64px] items-center gap-2.5 rounded-md border border-white/5 bg-white/[0.03] px-2.5 sm:px-3"
              >
                <div className="min-w-0 flex-1">
                  <p
                    className={`truncate text-[13px] font-semibold ${
                      isHidden ? "text-zinc-500 line-through" : "text-white"
                    }`}
                  >
                    {section.label}
                  </p>
                  <p className="truncate text-[11px] text-zinc-500">{section.desc}</p>
                </div>
                <button
                  type="button"
                  onClick={() => toggle(section.key)}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-[11px] font-semibold transition ${
                    isHidden
                      ? "border-white/10 text-zinc-400 hover:text-white"
                      : "border-[#ff5833]/40 text-[#ff5833] hover:bg-[#ff5833]/10"
                  }`}
                >
                  {isHidden ? <Eye size={13} /> : <EyeOff size={13} />}
                  {isHidden ? "Mostrar" : "Ocultar"}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
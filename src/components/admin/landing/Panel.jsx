import React, { useState } from "react";
import { ChevronDown } from "lucide-react";

/** Bloque plegable del editor. */
export default function Panel({ title, hint = "", children, defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#0d0d0f]">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left"
      >
        <span className="text-sm font-semibold text-white">{title}</span>
        <ChevronDown
          size={16}
          className={`shrink-0 text-white/40 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open ? (
        <div className="grid gap-4 border-t border-white/5 p-4">
          {hint ? <p className="text-xs leading-relaxed text-white/35">{hint}</p> : null}
          {children}
        </div>
      ) : null}
    </section>
  );
}
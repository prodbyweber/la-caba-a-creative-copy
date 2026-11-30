import React, { useState } from "react";

/**
 * Chips seleccionables. multi=false funciona como radio.
 */
export default function ChipGroup({ label, options, value, onChange, multi = false, allowOther = false }) {
  const [other, setOther] = useState("");
  const list = multi ? value || [] : value ? [value] : [];

  const toggle = (option) => {
    if (!multi) {
      onChange(value === option ? "" : option);
      return;
    }
    const next = list.includes(option) ? list.filter((v) => v !== option) : [...list, option];
    onChange(next);
  };

  return (
    <div>
      {label && (
        <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-white/35">{label}</p>
      )}
      <div className="flex flex-wrap gap-2">
        {options.map((option) => {
          const active = list.includes(option);
          return (
            <button
              key={option}
              type="button"
              onClick={() => toggle(option)}
              className="rounded-full px-3.5 py-2 text-[13px] font-medium transition-colors"
              style={{
                background: active ? "rgba(255,88,51,0.16)" : "rgba(255,255,255,0.05)",
                color: active ? "#ff8a6a" : "rgba(255,255,255,0.62)",
                border: `1px solid ${active ? "rgba(255,88,51,0.45)" : "rgba(255,255,255,0.07)"}`,
              }}
            >
              {option}
            </button>
          );
        })}
      </div>
      {allowOther && list.includes("Otro") && (
        <input
          value={other || ""}
          onChange={(e) => {
            setOther(e.target.value);
            onChange(e.target.value);
          }}
          placeholder="Especifica"
          className="mt-3 w-full rounded-xl bg-white/[0.04] border border-white/[0.08] px-3.5 py-2.5 text-sm text-white placeholder:text-white/25 outline-none focus:border-[#ff5833]/50"
        />
      )}
    </div>
  );
}
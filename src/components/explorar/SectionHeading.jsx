import React from "react";

/** Cabecera editorial: filete fino, antetítulo y titular con aire. */
export default function SectionHeading({ eyebrow, title, subtitle, className = "" }) {
  return (
    <div className={className}>
      <div
        className="h-px w-full"
        style={{ background: "linear-gradient(90deg, rgba(255,255,255,0.16), rgba(255,255,255,0.02))" }}
      />
      <div className="mt-5">
        {eyebrow && (
          <p className="text-[10px] font-bold uppercase text-white/35" style={{ letterSpacing: "0.3em" }}>
            {eyebrow}
          </p>
        )}
        <h2
          className="mt-2 text-2xl sm:text-3xl font-black text-white"
          style={{ letterSpacing: "-0.03em" }}
        >
          {title}
        </h2>
        {subtitle && <p className="mt-1.5 text-sm text-[#a0a0a0]">{subtitle}</p>}
      </div>
    </div>
  );
}
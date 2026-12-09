import React, { useRef, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Upload, Loader2 } from "lucide-react";

export function Field({ label, value, onChange, placeholder = "", multiline = false, hint = "" }) {
  const common =
    "w-full rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5 text-sm text-white placeholder:text-white/25 focus:border-[#ff5833]/60 focus:outline-none";
  return (
    <label className="block">
      <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.14em] text-white/40">
        {label}
      </span>
      {multiline ? (
        <textarea
          className={`${common} min-h-[86px] resize-y`}
          value={value || ""}
          placeholder={placeholder}
          onChange={(event) => onChange(event.target.value)}
        />
      ) : (
        <input
          className={common}
          value={value || ""}
          placeholder={placeholder}
          onChange={(event) => onChange(event.target.value)}
        />
      )}
      {hint ? <span className="mt-1 block text-[11px] text-white/30">{hint}</span> : null}
    </label>
  );
}

export function Toggle({ label, checked, onChange }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] transition-colors ${
        checked
          ? "border-[#ff5833]/50 bg-[#ff5833]/15 text-[#ff5833]"
          : "border-white/10 bg-white/[0.03] text-white/40"
      }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${checked ? "bg-[#ff5833]" : "bg-white/30"}`} />
      {label}
    </button>
  );
}

export function Select({ label, value, onChange, options = [] }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.14em] text-white/40">
        {label}
      </span>
      <select
        className="w-full rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5 text-sm text-white focus:border-[#ff5833]/60 focus:outline-none"
        value={value || ""}
        onChange={(event) => onChange(event.target.value)}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value} className="bg-[#0d0d0f]">
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}

export function MediaInput({ label, value, onChange, accept = "image/*,video/*", hint = "" }) {
  const inputRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const upload = async (file) => {
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      const result = await base44.integrations.Core.UploadPublicFile({ file });
      onChange(result.file_url);
    } catch (e) {
      setError("No se pudo subir el archivo.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.14em] text-white/40">
        {label}
      </span>
      <div className="flex gap-2">
        <input
          className="w-full rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5 text-sm text-white placeholder:text-white/25 focus:border-[#ff5833]/60 focus:outline-none"
          value={value || ""}
          placeholder="https://…"
          onChange={(event) => onChange(event.target.value)}
        />
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3 text-[11px] font-semibold uppercase tracking-[0.1em] text-white/60 hover:text-white"
        >
          {busy ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
          Subir
        </button>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="hidden"
        onChange={(event) => upload(event.target.files?.[0])}
      />
      {hint ? <span className="mt-1 block text-[11px] text-white/30">{hint}</span> : null}
      {error ? <span className="mt-1 block text-[11px] text-red-400">{error}</span> : null}
    </div>
  );
}
import React, { useRef, useState } from "react";
import { Upload, Check, Globe, Lock } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { STATUSES, MAX_AUDIO_MB } from "./constants";

const ACCEPTED = ["audio/mpeg", "audio/mp3", "audio/wav", "audio/x-wav", "audio/mp4", "audio/x-m4a", "audio/aac"];

export default function StepStatus({ draft, update, isReadOnly }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [progress, setProgress] = useState(0);
  const timerRef = useRef(null);

  const uploadAudio = async (file) => {
    setError("");
    if (!file) return;
    const okType = ACCEPTED.includes(file.type) || /\.(mp3|wav|m4a|aac)$/i.test(file.name);
    if (!okType) {
      setError("Formato no válido. Usa MP3, WAV, M4A o AAC.");
      return;
    }
    if (file.size > MAX_AUDIO_MB * 1024 * 1024) {
      setError(`El archivo supera ${MAX_AUDIO_MB} MB.`);
      return;
    }

    setBusy(true);
    setProgress(8);
    timerRef.current = setInterval(() => setProgress((p) => Math.min(92, p + 6)), 220);

    try {
      const res = await base44.integrations.Core.UploadPublicFile({ file });
      const url = res.file_url;
      const audio = new Audio(url);
      audio.preload = "metadata";
      const duration = await new Promise((resolve) => {
        audio.onloadedmetadata = () => resolve(Math.round(audio.duration || 0));
        audio.onerror = () => resolve(0);
        setTimeout(() => resolve(0), 8000);
      });
      update({ audio_file_url: url, audio_file_name: file.name, duration });
      setProgress(100);
    } catch (e) {
      setError("No se pudo subir el audio. Inténtalo de nuevo.");
    } finally {
      clearInterval(timerRef.current);
      setBusy(false);
      setTimeout(() => setProgress(0), 900);
    }
  };

  return (
    <div className="space-y-7">
      <div>
        <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-white/35">Estado</p>
        <div className="flex flex-wrap gap-2">
          {STATUSES.map((s) => {
            const active = (draft.status || "demo") === s.key;
            return (
              <button
                key={s.key}
                type="button"
                onClick={() => update({ status: s.key })}
                className="rounded-full px-3.5 py-2 text-[13px] font-medium"
                style={{
                  background: active ? s.bg : "rgba(255,255,255,0.05)",
                  color: active ? s.color : "rgba(255,255,255,0.6)",
                  border: `1px solid ${active ? s.color : "rgba(255,255,255,0.07)"}`,
                }}
              >
                {s.label}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-white/35">
          Audio <span className="normal-case tracking-normal text-white/20">(MP3, WAV o M4A)</span>
        </p>
        {draft.audio_file_url ? (
          <div className="flex items-center gap-3 rounded-xl border border-white/[0.08] bg-white/[0.03] px-3.5 py-3">
            <Check className="w-4 h-4 text-[#5ed4a0]" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] text-white/80">{draft.audio_file_name || "Audio subido"}</p>
              {draft.duration > 0 && (
                <p className="text-[11px] text-white/35">
                  {Math.floor(draft.duration / 60)}:{String(draft.duration % 60).padStart(2, "0")}
                </p>
              )}
            </div>
            <label className="cursor-pointer text-[11px] text-[#ff8a6a]">
              Cambiar
              <input type="file" accept="audio/*" className="hidden" onChange={(e) => uploadAudio(e.target.files?.[0])} />
            </label>
          </div>
        ) : (
          <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-white/15 py-4 text-[12px] text-white/45 hover:border-white/30">
            <Upload className="w-3.5 h-3.5" />
            {busy ? "Subiendo…" : "Subir archivo de audio"}
            <input type="file" accept="audio/*" className="hidden" onChange={(e) => uploadAudio(e.target.files?.[0])} />
          </label>
        )}
        {progress > 0 && (
          <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-white/10">
            <div className="h-full bg-[#ff5833] transition-all" style={{ width: `${progress}%` }} />
          </div>
        )}
        {error && <p className="mt-2 text-[11px] text-[#ff6b5a]">{error}</p>}
      </div>

      <div>
        <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-white/35">Visibilidad</p>
        <div className="flex gap-2">
          {[
            { key: false, label: "Privada", Icon: Lock },
            { key: true, label: "Pública", Icon: Globe },
          ].map((opt) => {
            const active = !!draft.is_public === opt.key;
            return (
              <button
                key={opt.label}
                type="button"
                onClick={() => update({ is_public: opt.key })}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl py-2.5 text-[12px] font-medium"
                style={{
                  background: active ? "rgba(255,88,51,0.14)" : "rgba(255,255,255,0.04)",
                  color: active ? "#ff8a6a" : "rgba(255,255,255,0.45)",
                  border: `1px solid ${active ? "rgba(255,88,51,0.4)" : "rgba(255,255,255,0.07)"}`,
                }}
              >
                <opt.Icon className="w-3.5 h-3.5" />
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
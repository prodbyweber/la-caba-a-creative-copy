import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { X, Download, FolderOpen, Check, Music2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { GENRES, STATUSES, statusOf, MAX_AUDIO_MB } from "./constants";

const ORANGE = "#ff5833";

const inputCls =
  "w-full rounded-lg bg-white/[0.05] px-3 py-2 text-[12.5px] text-white placeholder:text-white/25 outline-none focus:bg-white/[0.08]";
const labelCls = "mb-1 block text-[9.5px] font-semibold uppercase tracking-[0.14em] text-white/35";

const mmss = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

const readDuration = (url) =>
  new Promise((resolve) => {
    try {
      const audio = new Audio(url);
      audio.preload = "metadata";
      audio.onloadedmetadata = () => resolve(Math.round(audio.duration || 0));
      audio.onerror = () => resolve(0);
      setTimeout(() => resolve(0), 8000);
    } catch {
      resolve(0);
    }
  });

/** Información de la canción: datos editables, descarga y carpeta de Drive. */
export default function TrackInfoSheet({ track, readOnly, onClose, onSaved }) {
  const [form, setForm] = useState(null);
  const [folder, setFolder] = useState("");
  const [folderInput, setFolderInput] = useState("");
  const [editingFolder, setEditingFolder] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedAt, setSavedAt] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [audio, setAudio] = useState({ url: "", name: "", duration: 0 });
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");

  useEffect(() => {
    if (!track) return;
    setForm({
      title: track.title || "",
      display_artist: track.display_artist || "",
      genre: track.genre || (track.genres || [])[0] || "",
      bpm: track.bpm != null ? String(track.bpm) : "",
      key: track.key || "",
      release_date: track.release_date || "",
      status: statusOf(track.status).key,
    });
    setAudio({
      url: track.audio_file_url || "",
      name: track.audio_file_name || "",
      duration: track.duration || 0,
    });
    setUploadError("");
    setFolder(track.versions?.drive_folder || "");
    setFolderInput("");
    setEditingFolder(false);
    setSavedAt(false);
  }, [track]);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose?.();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  if (!track || !form) return null;

  const set = (k, v) => {
    setForm((f) => ({ ...f, [k]: v }));
    setSavedAt(false);
  };

  const persist = async (extra) => {
    setSaving(true);
    try {
      await base44.entities.Track.update(track.id, {
        title: form.title.trim() || "Sin título",
        display_artist: form.display_artist.trim(),
        genre: form.genre,
        genres: form.genre
          ? [form.genre, ...(track.genres || []).filter((g) => g !== form.genre)]
          : track.genres || [],
        ...(form.bpm ? { bpm: Number(form.bpm) } : {}),
        key: form.key,
        ...(form.release_date ? { release_date: form.release_date } : {}),
        status: form.status,
        ...extra,
      });
      setSavedAt(true);
      onSaved?.();
    } finally {
      setSaving(false);
    }
  };

  const attachFolder = async () => {
    const url = folderInput.trim();
    if (!url) return;
    const next = { ...(track.versions || {}), drive_folder: url };
    setFolder(url);
    setEditingFolder(false);
    setFolderInput("");
    await persist({ versions: next });
  };

  const uploadAudio = async (file) => {
    if (!file) return;
    setUploadError("");
    const okType = file.type?.startsWith("audio/") || /\.(mp3|wav|m4a|aac|mp4|ogg)$/i.test(file.name);
    if (!okType) {
      setUploadError("Formato no válido. Usa MP3, WAV o M4A.");
      return;
    }
    if (file.size > MAX_AUDIO_MB * 1024 * 1024) {
      setUploadError(`El archivo supera ${MAX_AUDIO_MB} MB.`);
      return;
    }

    setUploading(true);
    try {
      const res = await base44.integrations.Core.UploadPublicFile({ file });
      const url = res.file_url;
      const duration = await readDuration(url);
      await base44.entities.Track.update(track.id, {
        audio_file_url: url,
        audio_file_name: file.name,
        ...(duration ? { duration } : {}),
      });
      setAudio({ url, name: file.name, duration });
      onSaved?.();
    } catch {
      setUploadError("No se pudo subir el audio. Inténtalo de nuevo.");
    } finally {
      setUploading(false);
    }
  };

  const download = async () => {
    if (!audio.url) return;
    setDownloading(true);
    const fileName = audio.name || `${form.title || "cancion"}.mp3`;
    try {
      const res = await fetch(audio.url);
      if (!res.ok) throw new Error("download");
      const blob = await res.blob();
      const objectUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = objectUrl;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(objectUrl), 3000);
    } catch {
      const a = document.createElement("a");
      a.href = audio.url;
      a.download = fileName;
      a.target = "_blank";
      a.rel = "noopener";
      document.body.appendChild(a);
      a.click();
      a.remove();
    } finally {
      setDownloading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 12 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-0 z-[130] overflow-y-auto bg-[#0a0a0b]"
    >
      {/* Cabecera */}
      <div
        className="sticky top-0 z-10 flex items-center justify-between px-4 py-2.5 sm:px-6"
        style={{ background: "rgba(10,10,11,0.92)", backdropFilter: "blur(16px)", borderBottom: "1px solid rgba(255,255,255,0.06)" }}
      >
        <p className="text-[12.5px] font-semibold tracking-wide text-white/70">Información de la canción</p>
        <button
          type="button"
          onClick={onClose}
          className="flex h-8 w-8 items-center justify-center rounded-full bg-white/[0.06] text-white/70 transition-colors hover:text-white"
          aria-label="Cerrar"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="mx-auto w-full max-w-2xl px-4 pb-8 pt-4 sm:px-6">
        {/* Portada + título */}
        <div className="flex items-center gap-3">
          <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-white/[0.05]">
            {track.cover_url ? (
              <img src={track.cover_url} alt={track.title} className="h-full w-full object-cover" />
            ) : null}
          </div>
          <div className="min-w-0">
            <h1 className="truncate text-[18px] font-semibold leading-tight text-white">{form.title || "Sin título"}</h1>
            <p className="truncate text-[11.5px] text-white/40">{form.display_artist || "—"}</p>
            <span
              className="mt-1 inline-block rounded-full px-2 py-0.5 text-[9px] font-semibold"
              style={{ background: statusOf(form.status).bg, color: statusOf(form.status).color }}
            >
              {statusOf(form.status).label}
            </span>
          </div>
        </div>

        {/* Archivo de audio */}
        <div className="mt-3 flex items-center gap-2 rounded-lg bg-white/[0.04] px-2.5 py-1.5">
          <Music2 className="h-3.5 w-3.5 shrink-0 text-white/40" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[11.5px] text-white/75">
              {audio.name || (audio.url ? "Audio cargado" : "Sin audio")}
            </p>
            {audio.duration > 0 && <p className="text-[10px] text-white/30">{mmss(audio.duration)}</p>}
          </div>
          {!readOnly && (
            <label className="shrink-0 cursor-pointer text-[11px] font-semibold" style={{ color: ORANGE }}>
              {uploading ? "Subiendo…" : audio.url ? "Cambiar" : "Subir"}
              <input
                type="file"
                accept="audio/*"
                className="hidden"
                disabled={uploading}
                onChange={(e) => {
                  uploadAudio(e.target.files?.[0]);
                  e.target.value = "";
                }}
              />
            </label>
          )}
        </div>
        {uploadError && <p className="mt-1 text-[10.5px] text-[#ff6b5a]">{uploadError}</p>}

        {/* Campos */}
        <div className="mt-3 space-y-2.5">
          <div>
            <label className={labelCls}>Título</label>
            <input
              value={form.title}
              onChange={(e) => set("title", e.target.value)}
              disabled={readOnly}
              className={inputCls}
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className={labelCls}>Artista</label>
              <input
                value={form.display_artist}
                onChange={(e) => set("display_artist", e.target.value)}
                disabled={readOnly}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Género</label>
              <select
                value={form.genre}
                onChange={(e) => set("genre", e.target.value)}
                disabled={readOnly}
                className={inputCls}
              >
                <option value="">Sin género</option>
                {GENRES.map((g) => (
                  <option key={g} value={g} className="bg-[#121214]">
                    {g}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className={labelCls}>BPM</label>
              <input
                value={form.bpm}
                onChange={(e) => set("bpm", e.target.value.replace(/[^0-9]/g, ""))}
                inputMode="numeric"
                disabled={readOnly}
                className={inputCls}
                placeholder="—"
              />
            </div>
            <div>
              <label className={labelCls}>Tonalidad</label>
              <input
                value={form.key}
                onChange={(e) => set("key", e.target.value)}
                disabled={readOnly}
                className={inputCls}
                placeholder="—"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className={labelCls}>Fecha</label>
              <input
                type="date"
                value={form.release_date}
                onChange={(e) => set("release_date", e.target.value)}
                disabled={readOnly}
                className={inputCls}
                style={{ colorScheme: "dark" }}
              />
            </div>
            <div>
              <label className={labelCls}>Estado</label>
              <select
                value={form.status}
                onChange={(e) => set("status", e.target.value)}
                disabled={readOnly}
                className={inputCls}
              >
                {STATUSES.map((s) => (
                  <option key={s.key} value={s.key} className="bg-[#121214]">
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Guardar + descargar */}
        <div className="mt-3.5 flex items-center gap-2">
          {!readOnly && (
            <button
              type="button"
              onClick={() => persist({})}
              disabled={saving}
              className="flex flex-1 items-center justify-center gap-2 rounded-lg py-2.5 text-[13px] font-semibold text-[#0a0a0b] transition-transform active:scale-[0.99] disabled:opacity-60"
              style={{ background: ORANGE }}
            >
              {saving ? (
                "Guardando…"
              ) : savedAt ? (
                <>
                  <Check className="h-3.5 w-3.5" strokeWidth={2.6} /> Guardado
                </>
              ) : (
                "Guardar cambios"
              )}
            </button>
          )}
          <button
            type="button"
            onClick={download}
            disabled={downloading || !audio.url}
            className={`flex items-center justify-center gap-1.5 rounded-lg bg-white/[0.06] px-3 py-2.5 text-[12px] font-semibold text-white transition-colors hover:bg-white/10 disabled:opacity-40 ${
              readOnly ? "flex-1" : ""
            }`}
            aria-label="Descargar canción"
            title="Descargar canción"
          >
            <Download className="h-3.5 w-3.5" />
            {downloading ? "…" : "Descargar"}
          </button>
        </div>

        {/* Carpeta de Drive */}
        <div className="mt-2.5 rounded-xl border border-white/[0.07] bg-white/[0.02] px-3 py-2">
          <div className="flex items-center gap-2">
            <FolderOpen className="h-3.5 w-3.5 shrink-0 text-white/40" />
            {folder && !editingFolder ? (
              <>
                <a
                  href={folder}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-w-0 flex-1 truncate text-[12px] font-medium text-white/80 hover:text-white"
                >
                  Carpeta de Drive
                </a>
                {!readOnly && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingFolder(true);
                      setFolderInput(folder);
                    }}
                    className="shrink-0 text-[11px] text-white/40 hover:text-white/80"
                  >
                    Cambiar
                  </button>
                )}
              </>
            ) : readOnly ? (
              <p className="text-[11.5px] text-white/30">Sin carpeta adjunta.</p>
            ) : (
              <p className="text-[11.5px] text-white/35">Añadir carpeta de Drive</p>
            )}
          </div>

          {!readOnly && (!folder || editingFolder) && (
            <div className="mt-2 flex items-center gap-2">
              <input
                value={folderInput}
                onChange={(e) => setFolderInput(e.target.value)}
                placeholder="https://drive.google.com/…"
                className={`${inputCls} min-w-0`}
                inputMode="url"
              />
              <button
                type="button"
                onClick={attachFolder}
                disabled={!folderInput.trim()}
                className="shrink-0 rounded-lg bg-white/[0.08] px-3 py-2 text-[11.5px] font-semibold text-white/85 transition-colors hover:bg-white/10 disabled:opacity-40"
              >
                Adjuntar
              </button>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
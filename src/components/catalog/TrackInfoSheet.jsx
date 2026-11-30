import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { X, Download, FolderOpen, Pencil, Check } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { GENRES, STATUSES, statusOf } from "./constants";

const ORANGE = "#ff5833";

const inputCls =
  "w-full rounded-xl bg-white/[0.05] px-3.5 py-2.5 text-[13px] text-white placeholder:text-white/25 outline-none focus:bg-white/[0.08]";
const labelCls = "mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.16em] text-white/35";

/** Ficha completa de la canción: datos editables, descarga y carpeta de Drive. */
export default function TrackInfoSheet({ track, readOnly, onClose, onSaved, onEdit }) {
  const [form, setForm] = useState(null);
  const [folder, setFolder] = useState("");
  const [folderInput, setFolderInput] = useState("");
  const [editingFolder, setEditingFolder] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedAt, setSavedAt] = useState(false);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    if (!track) return;
    setForm({
      title: track.title || "",
      display_artist: track.display_artist || "",
      genre: track.genre || (track.genres || [])[0] || "",
      bpm: track.bpm != null ? String(track.bpm) : "",
      key: track.key || "",
      release_date: track.release_date || "",
      notes: track.notes || "",
      status: statusOf(track.status).key,
    });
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
        notes: form.notes,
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

  const download = async () => {
    if (!track.audio_file_url) return;
    setDownloading(true);
    try {
      const res = await fetch(track.audio_file_url);
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = track.audio_file_name || `${track.title || "cancion"}.mp3`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch {
      window.open(track.audio_file_url, "_blank");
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
        className="sticky top-0 z-10 flex items-center justify-between px-4 py-3 sm:px-6"
        style={{ background: "rgba(10,10,11,0.92)", backdropFilter: "blur(16px)", borderBottom: "1px solid rgba(255,255,255,0.06)" }}
      >
        <p className="text-[13px] font-semibold tracking-wide text-white/70">Información de la canción</p>
        <button
          type="button"
          onClick={onClose}
          className="flex h-9 w-9 items-center justify-center rounded-full bg-white/[0.06] text-white/70 transition-colors hover:text-white"
          aria-label="Cerrar"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="mx-auto w-full max-w-2xl px-4 pb-24 pt-6 sm:px-6">
        {/* Portada + título */}
        <div className="flex items-center gap-4">
          <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-white/[0.05]">
            {track.cover_url ? (
              <img src={track.cover_url} alt={track.title} className="h-full w-full object-cover" />
            ) : null}
          </div>
          <div className="min-w-0">
            <h1 className="truncate text-[22px] font-semibold leading-tight text-white">{form.title || "Sin título"}</h1>
            <p className="mt-0.5 truncate text-[12px] text-white/40">{form.display_artist || "—"}</p>
            <span
              className="mt-2 inline-block rounded-full px-2 py-0.5 text-[9px] font-semibold"
              style={{ background: statusOf(form.status).bg, color: statusOf(form.status).color }}
            >
              {statusOf(form.status).label}
            </span>
          </div>
        </div>

        {/* Campos */}
        <div className="mt-7 space-y-4">
          <div>
            <label className={labelCls}>Título</label>
            <input
              value={form.title}
              onChange={(e) => set("title", e.target.value)}
              disabled={readOnly}
              className={inputCls}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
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

          <div className="grid grid-cols-2 gap-3">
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

          <div className="grid grid-cols-2 gap-3">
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

          <div>
            <label className={labelCls}>Notas</label>
            <textarea
              value={form.notes}
              onChange={(e) => set("notes", e.target.value)}
              disabled={readOnly}
              rows={4}
              className={`${inputCls} resize-none leading-relaxed`}
              placeholder="Ideas, referencias, pendientes…"
            />
          </div>
        </div>

        {/* Guardar */}
        {!readOnly && (
          <button
            type="button"
            onClick={() => persist({})}
            disabled={saving}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl py-3.5 text-[14px] font-semibold text-[#0a0a0b] transition-transform active:scale-[0.99] disabled:opacity-60"
            style={{ background: ORANGE }}
          >
            {saving ? "Guardando…" : savedAt ? <><Check className="h-4 w-4" strokeWidth={2.6} /> Cambios guardados</> : "Guardar cambios"}
          </button>
        )}

        {/* Descargar + editar ficha */}
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={download}
            disabled={downloading || !track.audio_file_url}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-white/[0.06] px-4 py-3 text-[13px] font-semibold text-white transition-colors hover:bg-white/10 disabled:opacity-40"
          >
            <Download className="h-4 w-4" /> {downloading ? "Descargando…" : "Descargar canción"}
          </button>
          {!readOnly && onEdit && (
            <button
              type="button"
              onClick={() => onEdit(track)}
              className="flex items-center justify-center gap-2 rounded-xl bg-white/[0.06] px-4 py-3 text-[13px] font-semibold text-white transition-colors hover:bg-white/10"
            >
              <Pencil className="h-3.5 w-3.5" /> Ficha completa
            </button>
          )}
        </div>

        {/* Carpeta de Drive */}
        <div className="mt-8 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-white/35">Carpeta de Drive</p>

          {folder && !editingFolder ? (
            <div className="mt-3 flex items-center gap-2">
              <a
                href={folder}
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-1 items-center gap-2 rounded-xl bg-white/[0.06] px-3.5 py-3 text-[13px] font-medium text-white transition-colors hover:bg-white/10"
              >
                <FolderOpen className="h-4 w-4 text-white/70" /> Carpeta adjunta
              </a>
              {!readOnly && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingFolder(true);
                    setFolderInput(folder);
                  }}
                  className="rounded-xl bg-white/[0.04] px-3 py-3 text-[12px] text-white/50 hover:text-white"
                >
                  Cambiar
                </button>
              )}
            </div>
          ) : readOnly ? (
            <p className="mt-3 text-[12px] text-white/30">Sin carpeta adjunta.</p>
          ) : (
            <div className="mt-3">
              <input
                value={folderInput}
                onChange={(e) => setFolderInput(e.target.value)}
                placeholder="https://drive.google.com/…"
                className={inputCls}
                inputMode="url"
              />
              <button
                type="button"
                onClick={attachFolder}
                disabled={!folderInput.trim()}
                className="mt-2 w-full rounded-xl bg-white/[0.06] py-2.5 text-[12.5px] font-semibold text-white/85 transition-colors hover:bg-white/10 disabled:opacity-40"
              >
                Adjuntar carpeta
              </button>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
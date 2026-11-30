import React, { useEffect, useRef, useState } from "react";
import { Upload, Check, AlertTriangle } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { COVERS, paintCover, coverToFile, coverById } from "./coverArt";
import { MIN_COVER_PX } from "./constants";

/** Portada 1:1: biblioteca de portadas generadas o subida con recorte cuadrado. */
export default function CoverPicker({ coverId, coverUrl, title, artist, onColor, onUpload }) {
  const [tab, setTab] = useState(coverUrl && !coverId ? "upload" : "color");
  const [img, setImg] = useState(null);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [warning, setWarning] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const dragRef = useRef(null);
  const previewRef = useRef(null);
  const cropRef = useRef(null);

  const selected = coverById(coverId);

  // Vista previa grande de la portada generada
  useEffect(() => {
    if (!selected || !previewRef.current) return;
    paintCover(previewRef.current, selected, { title, artist });
  }, [selected, title, artist]);

  // Vista previa del recorte
  useEffect(() => {
    if (!img || !cropRef.current) return;
    drawCrop(cropRef.current, img, zoom, offset);
  }, [img, zoom, offset]);

  const pickFile = (file) => {
    setError("");
    setWarning("");
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("El archivo debe ser una imagen.");
      return;
    }
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      if (image.width !== image.height) setWarning("La imagen no es cuadrada: ajusta el encuadre.");
      if (Math.min(image.width, image.height) < MIN_COVER_PX) {
        setWarning(`Resolución baja. Recomendamos al menos ${MIN_COVER_PX}×${MIN_COVER_PX} px.`);
      }
      setImg(image);
      setZoom(1);
      setOffset({ x: 0, y: 0 });
    };
    image.onerror = () => setError("No se pudo leer la imagen.");
    image.src = url;
  };

  const startDrag = (e) => {
    dragRef.current = { x: e.clientX, y: e.clientY, ox: offset.x, oy: offset.y };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  const onDrag = (e) => {
    if (!dragRef.current) return;
    const size = cropRef.current?.clientWidth || 280;
    const dx = (e.clientX - dragRef.current.x) / size;
    const dy = (e.clientY - dragRef.current.y) / size;
    setOffset({
      x: Math.max(-0.6, Math.min(0.6, dragRef.current.ox + dx)),
      y: Math.max(-0.6, Math.min(0.6, dragRef.current.oy + dy)),
    });
  };
  const endDrag = () => {
    dragRef.current = null;
  };

  const commitCrop = async () => {
    if (!img) return;
    setBusy(true);
    setError("");
    try {
      const canvas = document.createElement("canvas");
      canvas.width = 1024;
      canvas.height = 1024;
      drawCrop(canvas, img, zoom, offset);
      const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.92));
      const file = new File([blob], "cover.jpg", { type: "image/jpeg" });
      const res = await base44.integrations.Core.UploadPublicFile({ file });
      onUpload(res.file_url);
      setImg(null);
    } catch (e) {
      setError("No se pudo subir la portada.");
    } finally {
      setBusy(false);
    }
  };

  const chooseColor = async (def) => {
    onColor(def.id, "");
    setBusy(true);
    try {
      const file = await coverToFile(def, { title, artist });
      const res = await base44.integrations.Core.UploadPublicFile({ file });
      onColor(def.id, res.file_url);
    } catch (e) {
      /* la portada generada se puede volver a generar al guardar */
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <div className="flex gap-1 rounded-full bg-white/[0.05] p-1 w-fit">
        {[
          { key: "color", label: "Elegir color" },
          { key: "upload", label: "Subir portada" },
        ].map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className="rounded-full px-4 py-1.5 text-[12px] font-semibold transition-colors"
            style={{
              background: tab === t.key ? "#f1efe8" : "transparent",
              color: tab === t.key ? "#0a0a0b" : "rgba(255,255,255,0.5)",
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "color" ? (
        <div className="mt-5">
          <div className="mx-auto w-full max-w-[240px]">
            <canvas ref={previewRef} width={640} height={640} className="w-full aspect-square rounded-2xl" />
          </div>
          <div className="mt-5 grid grid-cols-4 gap-2.5">
            {COVERS.map((def) => (
              <CoverSwatch key={def.id} def={def} active={coverId === def.id} onClick={() => chooseColor(def)} />
            ))}
          </div>
        </div>
      ) : (
        <div className="mt-5">
          {coverUrl ? (
            <div className="mx-auto w-full max-w-[240px]">
              <img src={coverUrl} alt="Portada" className="w-full aspect-square rounded-2xl object-cover" />
              <div className="mt-3 flex items-center gap-2 justify-center text-[11px] text-[#5ed4a0]">
                <Check className="w-3.5 h-3.5" /> Portada cuadrada lista
              </div>
            </div>
          ) : (
            <p className="text-center text-[12px] text-white/35">Sube una imagen cuadrada, mínimo {MIN_COVER_PX}×{MIN_COVER_PX} px.</p>
          )}

          {img ? (
            <div className="mt-4">
              <canvas
                ref={cropRef}
                width={1024}
                height={1024}
                onPointerDown={startDrag}
                onPointerMove={onDrag}
                onPointerUp={endDrag}
                onPointerCancel={endDrag}
                className="mx-auto w-full max-w-[280px] aspect-square rounded-2xl touch-none cursor-grab active:cursor-grabbing"
              />
              <input
                type="range"
                min="1"
                max="3"
                step="0.01"
                value={zoom}
                onChange={(e) => setZoom(Number(e.target.value))}
                className="mt-4 w-full accent-[#ff5833]"
              />
              <div className="mt-3 flex gap-2">
                <button type="button" onClick={() => setImg(null)} className="flex-1 rounded-xl border border-white/10 py-2.5 text-[12px] text-white/50">
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={commitCrop}
                  disabled={busy}
                  className="flex-1 rounded-xl bg-[#ff5833] py-2.5 text-[12px] font-semibold text-[#0a0a0b] disabled:opacity-50"
                >
                  {busy ? "Subiendo..." : "Usar esta foto"}
                </button>
              </div>
            </div>
          ) : (
            <label className="mt-4 flex items-center justify-center gap-2 rounded-xl border border-dashed border-white/15 py-3.5 text-[12px] text-white/45 cursor-pointer hover:border-white/30">
              <Upload className="w-3.5 h-3.5" />
              {coverUrl ? "Cambiar imagen" : "Elegir imagen"}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => pickFile(e.target.files?.[0])}
              />
            </label>
          )}
        </div>
      )}

      {warning && (
        <p className="mt-3 flex items-center gap-1.5 text-[11px] text-[#ffb020]">
          <AlertTriangle className="w-3.5 h-3.5" /> {warning}
        </p>
      )}
      {error && <p className="mt-2 text-[11px] text-[#ff6b5a]">{error}</p>}
      {busy && tab === "color" && <p className="mt-2 text-center text-[11px] text-white/30">Generando portada…</p>}
    </div>
  );
}

function CoverSwatch({ def, active, onClick }) {
  const ref = useRef(null);
  useEffect(() => {
    if (ref.current) paintCover(ref.current, def, {});
  }, [def]);
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Portada ${def.id}`}
      className="relative rounded-xl overflow-hidden aspect-square"
      style={{ outline: active ? "2px solid #ff5833" : "none", outlineOffset: 2 }}
    >
      <canvas ref={ref} width={160} height={160} className="w-full h-full" />
    </button>
  );
}

function drawCrop(canvas, img, zoom, offset) {
  const size = canvas.width;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.fillStyle = "#0a0a0b";
  ctx.fillRect(0, 0, size, size);
  const base = Math.max(size / img.width, size / img.height);
  const s = base * zoom;
  const w = img.width * s;
  const h = img.height * s;
  const x = (size - w) / 2 + offset.x * size;
  const y = (size - h) / 2 + offset.y * size;
  ctx.drawImage(img, x, y, w, h);
}
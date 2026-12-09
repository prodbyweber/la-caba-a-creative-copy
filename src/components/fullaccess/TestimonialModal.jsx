import React, { useEffect } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { parseVideoSource } from "@/lib/videoEmbed";
import "./testimonial-modal.css";

/**
 * Testimonio en grande: el vídeo se abre centrado sobre el fondo de la marca y
 * arranca solo, con su propio reproductor para controlar el sonido.
 */
export default function TestimonialModal({ item, onClose }) {
  const source = parseVideoSource(item?.video_url, { autoplay: true });

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [onClose]);

  if (!source) return null;

  return createPortal(
    <div
      className="fa-tmodal"
      role="dialog"
      aria-modal="true"
      aria-label={item?.name || "Testimonio"}
      onClick={onClose}
    >
      <button type="button" className="fa-tmodal__close" onClick={onClose} aria-label="Cerrar el vídeo">
        <X size={22} strokeWidth={2.2} />
      </button>

      <div className="fa-tmodal__frame" onClick={(event) => event.stopPropagation()}>
        <iframe
          key={source.embedUrl}
          src={source.embedUrl}
          title={item?.name || "Testimonio"}
          allow="autoplay; fullscreen; picture-in-picture; clipboard-write; encrypted-media"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
        />
      </div>
    </div>,
    document.body
  );
}
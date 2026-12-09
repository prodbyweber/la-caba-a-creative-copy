import React, { useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";

/**
 * Vídeo destacado en línea: en bucle y en silencio; al pulsar suena, sin
 * abrir lightbox ni pantalla completa.
 */
export default function FeaturedVideo({ src, poster, title, text }) {
  const ref = useRef(null);
  const [sound, setSound] = useState(false);

  if (!src) return null;

  const toggle = () => {
    const video = ref.current;
    if (!video) return;
    if (sound) {
      video.muted = true;
      setSound(false);
      return;
    }
    video.muted = false;
    video.volume = 1;
    const attempt = video.play();
    if (attempt && attempt.catch) attempt.catch(() => {});
    setSound(true);
  };

  return (
    <div className="l4-featured">
      <video
        ref={ref}
        className="l4-featured__video"
        src={src}
        poster={poster || undefined}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        controls={false}
        disablePictureInPicture
        disableRemotePlayback
        controlsList="nodownload nofullscreen noremoteplayback"
        onClick={toggle}
      />

      <button
        type="button"
        className="l4-featured__sound"
        onClick={toggle}
        aria-label={sound ? "Silenciar el vídeo" : "Activar el sonido del vídeo"}
      >
        {sound ? <VolumeX size={16} /> : <Volume2 size={16} />}
        <span>{sound ? "Silenciar" : "Activar sonido"}</span>
      </button>

      {title || text ? (
        <div className="l4-featured__body">
          {title ? <h3 className="l4-featured__title">{title}</h3> : null}
          {text ? <p className="l4-featured__text">{text}</p> : null}
        </div>
      ) : null}
    </div>
  );
}
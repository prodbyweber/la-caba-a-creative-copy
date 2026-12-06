import { useEffect, useState } from "react";

/**
 * Tamaño exacto para que un vídeo 16:9 llene el marco recortando lo que sobra,
 * sin bandas negras ni desplazamientos de esquina.
 */
export default function useCoverSize(ref, ratio = 16 / 9) {
  const [size, setSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;

    const measure = () => {
      const width = el.clientWidth;
      const height = el.clientHeight;
      if (!width || !height) return;
      // Se ajusta a la altura del marco: en horizontal el vídeo se ve entero y
      // en vertical llena la pantalla recortando los lados.
      setSize({ width: Math.round(height * ratio), height });
    };

    measure();

    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", measure);
      return () => window.removeEventListener("resize", measure);
    }

    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref, ratio]);

  return size;
}
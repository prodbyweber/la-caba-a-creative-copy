import React, { useEffect, useState } from "react";
import GateCta from "@/components/productor/GateCta";

const SHOW_AT = 0.8;
const HIDE_AT = 0.5;

/**
 * Barra fija inferior con el mismo CTA.
 * Aparece al 80 % del scroll y solo se oculta al volver por debajo del 50 %
 * (histéresis: entre el 50 % y el 80 % se queda como está).
 */
export default function FixedCtaBar({ unlocked, pulse, onOpenForm }) {
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? window.scrollY / max : 0;
      setShown((prev) => (prev ? ratio > HIDE_AT : ratio >= SHOW_AT));
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <div className={`p-fixedbar${shown ? " is-on" : ""}`} aria-hidden={!shown}>
      <div className="p-fixedbar__inner">
        <GateCta unlocked={unlocked} pulse={pulse} onOpenForm={onOpenForm} />
      </div>
    </div>
  );
}
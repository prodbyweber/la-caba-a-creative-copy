import React, { useEffect, useState } from "react";
import { ArrowRight, Lock } from "lucide-react";
import { LOCKED_LABEL, OPEN_LABEL } from "@/components/fullaccess/WaitCta";

const SHOW_AT = 0.8;
const HIDE_AT = 0.5;

const prefersReduced = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** CTA fija inferior: aparece al 80 % de la página y solo se oculta por debajo del 50 %. */
export default function StickyCtaBar({ unlocked, pulse, onOpenForm, onLockedClick }) {
  const [visible, setVisible] = useState(false);
  const [bannerHeight, setBannerHeight] = useState(0);
  const [atEnd, setAtEnd] = useState(false);

  // Junto al botón del cierre y en el pie la pastilla desaparece: nunca dos botones iguales.
  useEffect(() => {
    const targets = ["site-foot"]
      .map((id) => document.getElementById(id))
      .filter(Boolean);
    if (!targets.length) return undefined;

    const visible = new Map();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => visible.set(entry.target.id, entry.isIntersecting));
        setAtEnd(Array.from(visible.values()).some(Boolean));
      },
      { threshold: 0.15 }
    );
    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let frame = 0;

    const measure = () => {
      frame = 0;
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? window.scrollY / max : 0;
      // Histéresis: entra al 70 % y no se va hasta bajar del 50 %.
      setVisible((was) => (was ? ratio > HIDE_AT : ratio >= SHOW_AT));
    };

    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  // El banner de cookies ocupa la parte baja: la pastilla se coloca por encima.
  useEffect(() => {
    const measureBanner = () => {
      const banner = document.querySelector("[data-cookie-banner]");
      setBannerHeight(banner ? Math.round(banner.getBoundingClientRect().height) : 0);
    };
    measureBanner();
    const observer = new MutationObserver(measureBanner);
    observer.observe(document.body, { childList: true, subtree: true });
    window.addEventListener("resize", measureBanner);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measureBanner);
    };
  }, []);

  const active = visible && !atEnd;

  return (
    <div
      className={`fa-stickycta${active ? " is-on" : ""}`}
      style={{ "--banner-h": `${bannerHeight}px` }}
    >
      <button
        type="button"
        className={`fa-cta fa-cta--bar${unlocked ? " is-open" : ""}${pulse ? " is-pulse" : ""}`}
        aria-disabled={!unlocked}
        aria-hidden={!active}
        tabIndex={active ? 0 : -1}
        onClick={unlocked ? onOpenForm : onLockedClick}
      >
        {unlocked ? (
          <>
            <span>{OPEN_LABEL}</span>
            <ArrowRight size={17} />
          </>
        ) : (
          <>
            <Lock size={14} />
            <span>{LOCKED_LABEL}</span>
          </>
        )}
      </button>
    </div>
  );
}
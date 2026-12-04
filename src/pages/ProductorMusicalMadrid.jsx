import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import "@/components/fullaccess/fa.css";
import "@/components/fullaccess/fa-landing.css";
import "@/components/fullaccess/fa-v4.css";
import "@/components/fullaccess/fa-sections.css";
import "@/components/productor/productor.css";
import useFullAccessContent from "@/hooks/useFullAccessContent";
import useProductorSeo from "@/components/productor/useProductorSeo";
import ProductorNav from "@/components/productor/ProductorNav";
import ProductorHero from "@/components/productor/ProductorHero";
import BrandsSection from "@/components/productor/BrandsSection";
import MethodSection from "@/components/productor/MethodSection";
import ArtistsSection from "@/components/productor/ArtistsSection";
import TestimonialsSection from "@/components/productor/TestimonialsSection";
import BehindSection from "@/components/productor/BehindSection";
import SelectedProjects from "@/components/fullaccess/SelectedProjects";
import FaqSection from "@/components/productor/FaqSection";
import ClosingSection from "@/components/productor/ClosingSection";
import FixedCtaBar from "@/components/productor/FixedCtaBar";

const HERO_TITLE =
  "De canciones sueltas a un catálogo que ponga tu sonido en el mapa en 90 días";
const HERO_SUBTITLE = "Producción musical, dirección creativa y estrategia de lanzamiento.";

/**
 * /productor-musical-madrid — página personal de Santiago Weber.
 * Duplica el flujo de /start (VSL, desbloqueo y formulario /admision) con su
 * propio orden, textos y zonas de color. /start no se toca.
 */
export default function ProductorMusicalMadrid() {
  const { settings, projects, demos, artists, testimonials, podcast, loading } =
    useFullAccessContent();
  const navigate = useNavigate();

  // El desbloqueo dura la visita (la pestaña), no se guarda entre sesiones.
  const [unlocked, setUnlocked] = useState(() => {
    try {
      return window.sessionStorage.getItem("productor_gate") === "1";
    } catch {
      return false;
    }
  });
  const [pulse, setPulse] = useState(false);
  const [videoPlaying, setVideoPlaying] = useState(false);

  useProductorSeo({
    vimeoUrl: settings.vimeo_url,
    thumbnailUrl: settings.vimeo_poster_url || settings.hero_image_url,
  });

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // Página descartada: se mantiene fuera de los buscadores.
  useEffect(() => {
    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex, nofollow";
    document.head.appendChild(meta);
    return () => meta.remove();
  }, []);

  // Un solo pulso, y solo en el momento de desbloquearse.
  const wasUnlocked = useRef(unlocked);
  useEffect(() => {
    if (!unlocked || wasUnlocked.current) {
      wasUnlocked.current = unlocked;
      return undefined;
    }
    wasUnlocked.current = true;
    setPulse(true);
    const timer = window.setTimeout(() => setPulse(false), 1200);
    return () => window.clearTimeout(timer);
  }, [unlocked]);

  const handleUnlock = useCallback(() => {
    setUnlocked(true);
    try {
      window.sessionStorage.setItem("productor_gate", "1");
    } catch {
      /* almacenamiento no disponible */
    }
  }, []);
  const handlePlayingChange = useCallback((value) => setVideoPlaying(value), []);

  // Mismo destino que en /start: el formulario de /admision con las UTM.
  const openBrief = useCallback(() => {
    const current = new URLSearchParams(window.location.search);
    const next = new URLSearchParams({ source: "vsl" });
    ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"].forEach((key) => {
      const value = current.get(key);
      if (value) next.set(key, value);
    });
    navigate(`/admision?${next.toString()}`);
  }, [navigate]);

  // Trabajo de cada artista para el pie de los testimonios.
  const works = useMemo(() => {
    const map = {};
    demos.forEach((demo) => {
      if (demo.artist && demo.song) map[demo.artist] = demo.song;
    });
    return map;
  }, [demos]);

  if (loading) {
    return (
      <div className="fa p-page">
        <ProductorNav />
        <div id="video" aria-busy="true">
          <div className="fa-hero">
            <div className="fa-cover" style={{ background: "#0a0a0b", minHeight: "56.25vw" }} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fa p-page">
      <ProductorNav hidden={videoPlaying} />

      <div id="video">
        <ProductorHero
          settings={settings}
          unlocked={unlocked}
          pulse={pulse}
          onUnlock={handleUnlock}
          onOpenForm={openBrief}
          onPlayingChange={handlePlayingChange}
          title={HERO_TITLE}
          subtitle={HERO_SUBTITLE}
        />
      </div>

      <div className="p-zone p-zone--neutral">
        <BrandsSection />
      </div>

      <div className="p-zone p-zone--intense">
        <MethodSection />
      </div>

      <div className="p-zone p-zone--neutral">
        <ArtistsSection demos={demos} artists={artists} settings={settings} />
      </div>

      <div className="p-zone p-zone--mid">
        <TestimonialsSection items={testimonials} works={works} />
      </div>

      <div className="p-zone p-zone--mid">
        <BehindSection podcast={podcast} />
      </div>

      <div className="p-zone p-zone--mid">
        <SelectedProjects projects={projects} />
      </div>

      <div className="p-zone p-zone--neutral">
        <FaqSection />
      </div>

      <div className="p-zone p-zone--intense">
        <ClosingSection unlocked={unlocked} pulse={pulse} onOpenForm={openBrief} />
      </div>

      <FixedCtaBar unlocked={unlocked} pulse={pulse} onOpenForm={openBrief} />
    </div>
  );
}
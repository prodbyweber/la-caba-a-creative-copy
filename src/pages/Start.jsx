import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import "@/components/fullaccess/fa.css";
import "@/components/fullaccess/fa-landing.css";
import "@/components/fullaccess/fa-v4.css";
import "@/components/fullaccess/fa-sections.css";
import "@/components/fullaccess/fa-start.css";
import "@/components/fullaccess/start/fa-vsl.css";
import useFullAccessContent from "@/hooks/useFullAccessContent";
import useStartSeo from "@/components/fullaccess/useStartSeo";
import FullAccessNav from "@/components/fullaccess/FullAccessNav";
import StartHero from "@/components/fullaccess/start/StartHero";
import TrustStrip from "@/components/fullaccess/start/TrustStrip";
import CabanaSection from "@/components/fullaccess/start/CabanaSection";
import SoundsSection from "@/components/fullaccess/start/SoundsSection";
import TimelineSection from "@/components/fullaccess/start/TimelineSection";
import CompareSection from "@/components/fullaccess/start/CompareSection";
import ForWhomSection from "@/components/fullaccess/start/ForWhomSection";
import ArtistsDemosSection from "@/components/fullaccess/start/ArtistsDemosSection";
import TestimonialsSection from "@/components/fullaccess/TestimonialsSection";
import BehindSection from "@/components/fullaccess/BehindSection";
import SelectedProjects from "@/components/fullaccess/SelectedProjects";
import ClosingSection from "@/components/fullaccess/start/ClosingSection";
import StickyCtaBar from "@/components/fullaccess/StickyCtaBar";
import StartFooter from "@/components/fullaccess/StartFooter";
import { trackCustom } from "@/lib/metaPixel";
import { BEHIND_BIO } from "@/lib/startVsl";

const GATE_KEY = "fa_start_gate";

const readGate = () => {
  try {
    return window.sessionStorage.getItem(GATE_KEY) === "1";
  } catch {
    return false;
  }
};

const reducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function Start() {
  const { settings, projects, demos, artists, podcast, testimonials, collabLogos, loading } =
    useFullAccessContent();
  const navigate = useNavigate();

  // Un único estado para todos los botones de la página.
  const [unlocked, setUnlocked] = useState(readGate);
  const [revealed, setRevealed] = useState(readGate);
  const [playing, setPlaying] = useState(false);
  const [pulse, setPulse] = useState(false);

  const santiagoPhoto = useMemo(() => {
    const found = (artists || []).find((artist) => /santiago/i.test(artist.name || ""));
    return found?.image_url || "";
  }, [artists]);

  useStartSeo({
    imageUrl: santiagoPhoto,
    videoUrl: settings?.preview_video_url || "",
  });

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // Un solo latido, y solo en el momento de desbloquearse.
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

  // El vídeo termina: se desbloquea el envío y se despliegan las secciones.
  const handleEnded = useCallback(() => {
    setUnlocked(true);
    setRevealed(true);
    try {
      window.sessionStorage.setItem(GATE_KEY, "1");
    } catch {
      /* almacenamiento no disponible */
    }
  }, []);

  const handlePlayingChange = useCallback((value) => setPlaying(value), []);

  // Botón bloqueado: la página sube suavemente hasta el vídeo.
  const scrollToVideo = useCallback(() => {
    const target = document.getElementById("video");
    if (!target) return;
    target.scrollIntoView({
      behavior: reducedMotion() ? "auto" : "smooth",
      block: "start",
    });
  }, []);

  // Quien prefiere leer ve las secciones sin esperar al final del vídeo.
  const handleReadFirst = useCallback(() => {
    setRevealed(true);
    window.setTimeout(() => {
      const target = document.getElementById("contenido");
      if (!target) return;
      target.scrollIntoView({
        behavior: reducedMotion() ? "auto" : "smooth",
        block: "start",
      });
    }, 80);
  }, []);

  // Mismo formulario de /admision y mismos parámetros UTM.
  const openBrief = useCallback(() => {
    trackCustom("ClickEnviarProyecto");
    const current = new URLSearchParams(window.location.search);
    const next = new URLSearchParams({ source: "vsl" });
    ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"].forEach((key) => {
      const value = current.get(key);
      if (value) next.set(key, value);
    });
    navigate(`/admision?${next.toString()}`);
  }, [navigate]);

  const handleCta = unlocked ? openBrief : scrollToVideo;

  if (loading) {
    return (
      <div className="fa">
        <FullAccessNav />
        <div className="vsl-hero" aria-busy="true">
          <div className="fa-wrap">
            <div className="vsl-frame" style={{ background: "#0a0a0b" }} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fa">
      <FullAccessNav
        faded={playing}
        unlocked={unlocked}
        pulse={pulse}
        onClick={handleCta}
      />

      <main>
        <StartHero
          settings={settings}
          unlocked={unlocked}
          pulse={pulse}
          revealed={revealed}
          onEnded={handleEnded}
          onPlayingChange={handlePlayingChange}
          onCta={openBrief}
          onLockedClick={scrollToVideo}
          onReadFirst={handleReadFirst}
        />

        <div id="contenido" className={`vsl-body${revealed ? " is-open" : ""}`}>
          <TrustStrip logos={collabLogos} />
          <CabanaSection />
          <SoundsSection />
          <TimelineSection settings={settings} />
          <CompareSection />
          <ForWhomSection />
          <ArtistsDemosSection artists={artists} demos={demos} settings={settings} />
          <TestimonialsSection
            items={testimonials}
            title="Experiencias que dejan huella"
            subtitle="Lo que dicen los artistas"
          />
          <BehindSection photoUrl={santiagoPhoto} podcast={podcast} bio={BEHIND_BIO} />
          <SelectedProjects
            projects={projects}
            title={settings.projects_title}
            subtitle={settings.projects_subtitle}
          />
          <ClosingSection
            unlocked={unlocked}
            pulse={pulse}
            onCta={openBrief}
            onLockedClick={scrollToVideo}
          />
          <StartFooter />
        </div>
      </main>

      <StickyCtaBar
        unlocked={unlocked}
        pulse={pulse}
        onOpenForm={openBrief}
        onLockedClick={scrollToVideo}
        ready={revealed}
      />
    </div>
  );
}
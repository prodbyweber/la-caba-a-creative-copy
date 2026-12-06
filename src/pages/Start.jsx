import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Lock } from "lucide-react";
import "@/components/fullaccess/fa.css";
import "@/components/fullaccess/fa-landing.css";
import "@/components/fullaccess/fa-v4.css";
import "@/components/fullaccess/fa-sections.css";
import "@/components/fullaccess/fa-start.css";
import useFullAccessContent from "@/hooks/useFullAccessContent";
import useStartSeo from "@/components/fullaccess/useStartSeo";
import FullAccessNav from "@/components/fullaccess/FullAccessNav";
import HeroVSL from "@/components/fullaccess/HeroVSL";
import StatsSection from "@/components/fullaccess/StatsSection";
import BrandsStrip from "@/components/fullaccess/BrandsStrip";
import BehindSection from "@/components/fullaccess/BehindSection";
import Methodology from "@/components/fullaccess/Methodology";
import ArtistsCarousel from "@/components/fullaccess/ArtistsCarousel";
import DemoMasterSection from "@/components/fullaccess/DemoMasterSection";
import TestimonialsSection from "@/components/fullaccess/TestimonialsSection";
import SelectedProjects from "@/components/fullaccess/SelectedProjects";
import StickyCtaBar from "@/components/fullaccess/StickyCtaBar";
import StartFooter from "@/components/fullaccess/StartFooter";

const GATE_KEY = "fa_start_gate";

const readGate = () => {
  try {
    return window.sessionStorage.getItem(GATE_KEY) === "1";
  } catch {
    return false;
  }
};

const Zone = ({ tone, children }) => (
  <div className={`fa-zone fa-zone--${tone}`}>{children}</div>
);

export default function Start() {
  const { settings, projects, demos, artists, podcast, testimonials, stages, loading } =
    useFullAccessContent();
  const navigate = useNavigate();

  // Un único estado para los tres botones, vigente durante toda la visita.
  const [unlocked, setUnlocked] = useState(readGate);
  const [videoPlaying, setVideoPlaying] = useState(false);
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

  const handleUnlock = useCallback(() => {
    setUnlocked(true);
    try {
      window.sessionStorage.setItem(GATE_KEY, "1");
    } catch {
      /* almacenamiento no disponible */
    }
  }, []);

  const handlePlayingChange = useCallback((value) => setVideoPlaying(value), []);

  // Botón bloqueado: la página sube suavemente hasta el vídeo.
  const scrollToVideo = useCallback(() => {
    const target = document.getElementById("video");
    if (!target) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  }, []);

  // Mismo formulario de /admision y mismos parámetros UTM.
  const openBrief = useCallback(() => {
    const current = new URLSearchParams(window.location.search);
    const next = new URLSearchParams({ source: "vsl" });
    ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"].forEach((key) => {
      const value = current.get(key);
      if (value) next.set(key, value);
    });
    navigate(`/admision?${next.toString()}`);
  }, [navigate]);

  // Mientras llegan los datos reales no se pinta ningún contenido antiguo.
  if (loading) {
    return (
      <div className="fa">
        <FullAccessNav />
        <div id="video" aria-busy="true">
          <div className="fa-hero">
            <div
              className="fa-cover"
              style={{ background: "#0a0a0b", minHeight: "56.25vw" }}
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fa">
      <FullAccessNav hidden={videoPlaying} />

      <div id="video">
        <HeroVSL
          settings={settings}
          unlocked={unlocked}
          pulse={pulse}
          onUnlock={handleUnlock}
          onOpenForm={openBrief}
          onLockedClick={scrollToVideo}
          onPlayingChange={handlePlayingChange}
        />
      </div>

      <Zone tone="mid">
        <StatsSection />
      </Zone>

      <Zone tone="clean">
        <BrandsStrip title={settings.brands_title} />
      </Zone>

      <Zone tone="mid">
        <BehindSection
          photoUrl={santiagoPhoto}
          podcast={podcast}
          title={settings.behind_title}
          bio={settings.behind_bio}
        />
      </Zone>

      <Zone tone="impact">
        <Methodology settings={settings} stages={stages} />
      </Zone>

      <Zone tone="clean">
        <ArtistsCarousel
          artists={artists}
          settings={settings}
          title={settings.artists_title}
          subtitle={settings.artists_subtitle}
        />
        <DemoMasterSection demos={demos} />
      </Zone>

      <Zone tone="mid">
        <TestimonialsSection
          items={testimonials}
          title={settings.testimonials_title}
          subtitle={settings.testimonials_subtitle}
        />
      </Zone>

      <Zone tone="mid">
        <SelectedProjects
          projects={projects}
          title={settings.projects_title}
          subtitle={settings.projects_subtitle}
        />
      </Zone>

      <Zone tone="impact">
        <footer className="fa-wrap">
          <div className="fa-endcta">
            <button
              id="end-cta"
              type="button"
              className={`fa-cta${unlocked ? " is-open" : ""}`}
              aria-disabled={!unlocked}
              onClick={unlocked ? openBrief : scrollToVideo}
            >
              Enviar mi proyecto
              {unlocked ? <ArrowRight size={17} /> : <Lock size={15} />}
            </button>
          </div>
        </footer>
      </Zone>

      <StartFooter />

      <StickyCtaBar
        unlocked={unlocked}
        pulse={pulse}
        onOpenForm={openBrief}
        onLockedClick={scrollToVideo}
      />
    </div>
  );
}
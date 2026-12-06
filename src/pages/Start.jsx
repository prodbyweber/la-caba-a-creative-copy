import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import "@/components/fullaccess/fa.css";
import "@/components/fullaccess/fa-landing.css";
import "@/components/fullaccess/fa-v4.css";
import "@/components/fullaccess/fa-sections.css";
import "@/components/fullaccess/fa-start.css";
import "@/components/fullaccess/fa-cinema.css";
import useFullAccessContent from "@/hooks/useFullAccessContent";
import useStartSeo from "@/components/fullaccess/useStartSeo";
import FullAccessNav from "@/components/fullaccess/FullAccessNav";
import StartHero from "@/components/fullaccess/StartHero";
import LogosMarquee from "@/components/fullaccess/LogosMarquee";
import ComparisonSection from "@/components/fullaccess/ComparisonSection";
import PlatformSection from "@/components/fullaccess/PlatformSection";
import Methodology from "@/components/fullaccess/Methodology";
import TrayectoriaSection from "@/components/fullaccess/TrayectoriaSection";
import ArtistsCarousel from "@/components/fullaccess/ArtistsCarousel";
import DemoMasterSection from "@/components/fullaccess/DemoMasterSection";
import TestimonialsSection from "@/components/fullaccess/TestimonialsSection";
import SelectedProjects from "@/components/fullaccess/SelectedProjects";
import BehindSection from "@/components/fullaccess/BehindSection";
import Reveal from "@/components/fullaccess/Reveal";
import ProjectForm from "@/components/start/ProjectForm";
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

const reduceMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const scrollTo = (id) => {
  const target = document.getElementById(id);
  if (!target) return;
  target.scrollIntoView({ behavior: reduceMotion() ? "auto" : "smooth", block: "start" });
};

const Zone = ({ tone, children }) => <div className={`fa-zone fa-zone--${tone}`}>{children}</div>;

export default function Start() {
  const {
    settings,
    stats,
    projects,
    demos,
    artists,
    podcast,
    testimonials,
    stages,
    blocks,
    collabLogos,
    loading,
  } = useFullAccessContent();

  // Un único estado para todos los botones, vigente durante la visita.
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

  // Al terminar el vídeo se abre la página y baja hasta la primera sección.
  const handleVideoEnded = useCallback(() => {
    handleUnlock();
    window.setTimeout(() => scrollTo("colaboraciones"), 700);
  }, [handleUnlock]);

  const handleLockedClick = useCallback(() => scrollTo("video"), []);
  const handleCtaClick = useCallback(() => scrollTo("solicitud"), []);

  // Mientras llegan los datos reales no se pinta ningún contenido antiguo.
  if (loading) {
    return (
      <div className="fa">
        <FullAccessNav />
        <div id="video" aria-busy="true">
          <div className="fa-hero3">
            <div className="fa-vsl" style={{ background: "#0a0a0b" }} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fa">
      <FullAccessNav hidden={videoPlaying} />

      <div id="video">
        <StartHero
          title={settings.hero_title}
          subtitle={settings.hero_subtitle}
          note={settings.hero_note}
          vimeoUrl={settings.vimeo_url}
          videoUrl={settings.preview_video_url}
          poster={settings.hero_image_url}
          unlocked={unlocked}
          pulse={pulse}
          onUnlock={handleUnlock}
          onEnded={handleVideoEnded}
          onLockedClick={handleLockedClick}
          onCtaClick={handleCtaClick}
          onPlayingChange={setVideoPlaying}
        />
      </div>

      {/* Colaboraciones: siempre visible, justo debajo del VSL. */}
      <Zone tone="clean">
        <LogosMarquee
          logos={collabLogos}
          title={settings.brands_title}
          speed={settings.collab_speed}
          direction={settings.collab_direction}
          logoSize={settings.collab_logo_size}
        />
      </Zone>

      {/* Todo lo demás existe en el HTML desde el primer render: el candado
          solo lo oculta hasta que el vídeo termina. */}
      <div className={`fa-lock${unlocked ? "" : " is-locked"}`}>
        <Zone tone="mid">
          <ComparisonSection suena={blocks.suena} cabana={blocks.cabana} />
        </Zone>

        <Zone tone="clean">
          <PlatformSection items={blocks.caracteristica} />
        </Zone>

        <Zone tone="impact">
          <Methodology settings={settings} stages={stages} />
        </Zone>

        <Zone tone="clean">
          <TrayectoriaSection stats={stats} />
        </Zone>

        <Zone tone="mid">
          <Reveal>
            <ArtistsCarousel
              artists={artists}
              settings={settings}
              title={settings.artists_title}
              subtitle={settings.artists_subtitle}
            />
          </Reveal>
          <Reveal delay={80}>
            <DemoMasterSection demos={demos} />
          </Reveal>
        </Zone>

        <Zone tone="clean">
          <Reveal>
            <TestimonialsSection
              items={testimonials}
              title={settings.testimonials_title}
              subtitle={settings.testimonials_subtitle}
            />
          </Reveal>
        </Zone>

        <Zone tone="mid">
          <Reveal>
            <SelectedProjects
              projects={projects}
              title={settings.projects_title}
              subtitle={settings.projects_subtitle}
            />
          </Reveal>
        </Zone>

        <Zone tone="clean">
          <ProjectForm settings={settings} />
        </Zone>

        <Zone tone="mid">
          <BehindSection
            podcast={podcast}
            title={settings.behind_title}
            bio={settings.behind_bio}
            credit={settings.behind_credit}
          />
        </Zone>

        <StartFooter />
      </div>

      <StickyCtaBar
        unlocked={unlocked}
        pulse={pulse}
        onOpenForm={handleCtaClick}
        onLockedClick={handleLockedClick}
      />
    </div>
  );
}
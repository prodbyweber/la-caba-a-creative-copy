import React, { useCallback, useEffect, useRef, useState } from "react";
import "@/components/landing/v3/landing3.css";
import "@/components/landing/v3/landing3-extra.css";
import "@/components/landing/v4/landing4.css";
import { useLandingPage } from "@/hooks/useLandingPage";
import LandingNav4 from "@/components/landing/v4/LandingNav4";
import LandingHero4 from "@/components/landing/v4/LandingHero4";
import ServicesCollage from "@/components/landing/v4/ServicesCollage";
import MusicSection from "@/components/landing/v4/MusicSection";
import VideosSection from "@/components/landing/v4/VideosSection";
import StudioSection from "@/components/landing/v4/StudioSection";
import ContactSection from "@/components/landing/v4/ContactSection";
import LandingFooter4 from "@/components/landing/v4/LandingFooter4";

const CANONICAL = "https://cabanacreative.es";
const HEADER_OFFSET = 74;

function setMeta(attr, key, content) {
  if (!content) return;
  let tag = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!tag) {
    tag = document.createElement("meta");
    tag.setAttribute(attr, key);
    document.head.appendChild(tag);
  }
  tag.setAttribute("content", content);
}

function setJsonLd(data) {
  const id = "l4-jsonld";
  const previous = document.getElementById(id);
  if (previous) previous.remove();

  const social = [];
  if (data.contacto_instagram) {
    const handle = String(data.contacto_instagram).replace(/^@/, "").replace(/^https?:\/\/[^/]+\//, "");
    if (handle) social.push(`https://www.instagram.com/${handle}`);
  }

  const payload = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${CANONICAL}/#organization`,
        name: "Cabaña Creative",
        url: CANONICAL,
        logo: data.logo_url,
        description: data.seo_description,
        founder: { "@type": "Person", name: "Santiago Weber" },
        ...(social.length ? { sameAs: social } : {}),
      },
      {
        "@type": "ProfessionalService",
        "@id": `${CANONICAL}/#studio`,
        name: "Cabaña Creative",
        url: CANONICAL,
        image: data.seo_og_image,
        description: data.estudio_text || data.seo_description,
        areaServed: { "@type": "City", name: "Madrid" },
        serviceType: [
          "Producción musical",
          "Grabación",
          "Beatmaking",
          "Mezcla y mastering",
          "Videoclips",
        ],
        parentOrganization: { "@id": `${CANONICAL}/#organization` },
        ...(social.length ? { sameAs: social } : {}),
      },
    ],
  };

  const script = document.createElement("script");
  script.type = "application/ld+json";
  script.id = id;
  script.textContent = JSON.stringify(payload);
  document.head.appendChild(script);
}

const SECTION_COMPONENTS = {
  servicios: ServicesCollage,
  musica: MusicSection,
  videos: VideosSection,
  estudio: StudioSection,
  contacto: ContactSection,
};

export default function Landing() {
  const { data, loading } = useLandingPage();
  const rootRef = useRef(null);
  const [active, setActive] = useState("top");

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  useEffect(() => {
    if (!data) return;
    document.title = data.seo_title;
    setMeta("name", "description", data.seo_description);
    setMeta("property", "og:title", data.seo_title);
    setMeta("property", "og:description", data.seo_description);
    setMeta("property", "og:image", data.seo_og_image);
    setMeta("property", "og:type", "website");
    setMeta("property", "og:url", CANONICAL);
    setMeta("name", "twitter:card", "summary_large_image");
    setMeta("name", "twitter:title", data.seo_title);
    setMeta("name", "twitter:description", data.seo_description);
    setMeta("name", "twitter:image", data.seo_og_image);

    let canonical = document.head.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.setAttribute("rel", "canonical");
      document.head.appendChild(canonical);
    }
    canonical.setAttribute("href", CANONICAL);

    setJsonLd(data);
  }, [data]);

  const visibleSections = (data?.sections_order || []).filter(
    (key) => SECTION_COMPONENTS[key] && !(data?.sections_hidden || []).includes(key)
  );

  const scrollToId = useCallback((id) => {
    const root = rootRef.current;
    if (!root) return;
    if (id === "top") {
      root.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    const target = root.querySelector(`#${id}`);
    if (!target) return;
    const top =
      target.getBoundingClientRect().top - root.getBoundingClientRect().top + root.scrollTop - HEADER_OFFSET;
    root.scrollTo({ top, behavior: "smooth" });
  }, []);

  useEffect(() => {
    if (!data || !rootRef.current) return undefined;
    const root = rootRef.current;
    root.scrollTop = 0;

    const ids = ["top", ...visibleSections];
    if (!("IntersectionObserver" in window)) return undefined;

    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(entry.target.id);
        });
      },
      { root, rootMargin: "-45% 0px -50% 0px", threshold: 0 }
    );

    ids.forEach((key) => {
      const el = document.getElementById(key);
      if (el) spy.observe(el);
    });

    return () => spy.disconnect();
  }, [visibleSections.join("|")]);

  if (loading || !data) {
    return (
      <div className="ccl l4" style={{ display: "grid", placeItems: "center" }}>
        <div style={{ display: "grid", gap: 12, justifyItems: "center" }}>
          <span style={{ width: 7, height: 7, borderRadius: 999, background: "#ff5833" }} />
          <span
            style={{
              fontSize: 9,
              letterSpacing: "0.32em",
              textTransform: "uppercase",
              color: "rgba(241,239,232,0.4)",
            }}
          >
            Cabaña Creative
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="ccl l4" ref={rootRef}>
      <LandingNav4
        items={data?.menu_items || []}
        logo={data?.logo_url || ""}
        active={active}
        onNavigate={scrollToId}
      />

      <main>
        <LandingHero4 data={data} onNavigate={scrollToId} />

        {visibleSections.map((key) => {
          const Section = SECTION_COMPONENTS[key];
          return <Section key={key} data={data} onNavigate={scrollToId} />;
        })}

        <LandingFooter4 data={data} menu={data.menu_items} onNavigate={scrollToId} />
      </main>

      <div className="ccl-grain" aria-hidden="true" />
    </div>
  );
}
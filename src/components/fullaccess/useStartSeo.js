import { useEffect } from "react";

export const START_TITLE = "Santiago Weber | Productor musical en Madrid";
export const START_DESCRIPTION =
  "Santiago Weber, productor musical en Madrid. Producción musical, dirección creativa y estrategia de lanzamiento.";

const CANONICAL = "https://cabanacreative.es/start";

const META = [
  ["name", "description", START_DESCRIPTION],
  ["property", "og:title", START_TITLE],
  ["property", "og:description", START_DESCRIPTION],
  ["property", "og:type", "profile"],
  ["property", "og:url", CANONICAL],
  ["property", "og:locale", "es_ES"],
  ["name", "twitter:card", "summary_large_image"],
  ["name", "twitter:title", START_TITLE],
  ["name", "twitter:description", START_DESCRIPTION],
];

const setMeta = (attr, key, value) => {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  const previous = el ? el.getAttribute("content") : null;
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", value);
  return () => {
    if (previous === null) el.remove();
    else el.setAttribute("content", previous);
  };
};

const buildGraph = ({ imageUrl, videoUrl }) => {
  const person = {
    "@type": "Person",
    "@id": `${CANONICAL}#santiago-weber`,
    name: "Santiago Weber",
    jobTitle: "Productor musical",
    description: START_DESCRIPTION,
    url: CANONICAL,
    address: {
      "@type": "PostalAddress",
      addressLocality: "Madrid",
      addressCountry: "ES",
    },
  };
  if (imageUrl) person.image = imageUrl;

  const service = {
    "@type": "ProfessionalService",
    "@id": `${CANONICAL}#produccion-musical`,
    name: "Santiago Weber · Producción musical",
    description: START_DESCRIPTION,
    url: CANONICAL,
    areaServed: { "@type": "City", name: "Madrid" },
    address: {
      "@type": "PostalAddress",
      addressLocality: "Madrid",
      addressCountry: "ES",
    },
    founder: { "@id": `${CANONICAL}#santiago-weber` },
    serviceType: [
      "Producción musical",
      "Dirección creativa",
      "Estrategia de lanzamiento",
    ],
  };
  if (imageUrl) service.image = imageUrl;

  const graph = [person, service];

  if (videoUrl) {
    const video = {
      "@type": "VideoObject",
      name: "Santiago Weber, productor musical en Madrid",
      description: START_DESCRIPTION,
      uploadDate: "2026-01-01",
      contentUrl: videoUrl,
      embedUrl: CANONICAL,
    };
    if (imageUrl) video.thumbnailUrl = [imageUrl];
    graph.push(video);
  }

  return { "@context": "https://schema.org", "@graph": graph };
};

/** Title, meta sociales y datos estructurados de /start. */
export default function useStartSeo({ imageUrl, videoUrl } = {}) {
  useEffect(() => {
    const previousTitle = document.title;
    const undo = META.map(([attr, key, value]) => setMeta(attr, key, value));

    document.title = START_TITLE;

    if (imageUrl) undo.push(setMeta("property", "og:image", imageUrl));

    const previousCanonical = document.head.querySelector('link[rel="canonical"]');
    const canonicalPrev = previousCanonical ? previousCanonical.getAttribute("href") : null;
    const canonical = previousCanonical || document.createElement("link");
    canonical.setAttribute("rel", "canonical");
    canonical.setAttribute("href", CANONICAL);
    if (!previousCanonical) document.head.appendChild(canonical);

    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.textContent = JSON.stringify(buildGraph({ imageUrl, videoUrl }));
    document.head.appendChild(script);

    return () => {
      document.title = previousTitle;
      undo.forEach((restore) => restore());
      if (canonicalPrev === null) canonical.remove();
      else canonical.setAttribute("href", canonicalPrev);
      script.remove();
    };
  }, [imageUrl, videoUrl]);
}
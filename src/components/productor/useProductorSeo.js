import { useEffect } from "react";
import { FAQ_ITEMS } from "@/components/productor/FaqSection";

export const SEO_TITLE = "Santiago Weber | Productor musical en Madrid";
export const SEO_DESCRIPTION =
  "Santiago Weber, productor musical en Madrid. Producción musical, dirección creativa y estrategia de lanzamiento.";
export const SEO_URL = "https://cabanacreative.es/productor-musical-madrid";

const setMeta = (attr, key, content, store) => {
  if (!content) return;
  const selector = `meta[${attr}="${key}"]`;
  let tag = document.head.querySelector(selector);
  const previous = tag ? tag.getAttribute("content") : null;
  if (!tag) {
    tag = document.createElement("meta");
    tag.setAttribute(attr, key);
    document.head.appendChild(tag);
  }
  tag.setAttribute("content", content);
  store.push({ tag, previous });
};

/**
 * Metadatos y datos estructurados de /productor-musical-madrid.
 * Al salir se restauran los valores que hubiera en el documento.
 */
export default function useProductorSeo({ vimeoUrl, thumbnailUrl }) {
  useEffect(() => {
    const touched = [];
    const previousTitle = document.title;
    document.title = SEO_TITLE;

    setMeta("name", "description", SEO_DESCRIPTION, touched);
    setMeta("property", "og:title", SEO_TITLE, touched);
    setMeta("property", "og:description", SEO_DESCRIPTION, touched);
    setMeta("property", "og:url", SEO_URL, touched);
    setMeta("property", "og:type", "website", touched);
    setMeta("property", "og:locale", "es_ES", touched);
    if (thumbnailUrl) setMeta("property", "og:image", thumbnailUrl, touched);
    setMeta("name", "twitter:card", "summary_large_image", touched);
    setMeta("name", "twitter:title", SEO_TITLE, touched);
    setMeta("name", "twitter:description", SEO_DESCRIPTION, touched);
    if (thumbnailUrl) setMeta("name", "twitter:image", thumbnailUrl, touched);

    let canonical = document.head.querySelector('link[rel="canonical"]');
    const previousCanonical = canonical ? canonical.getAttribute("href") : null;
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.setAttribute("rel", "canonical");
      document.head.appendChild(canonical);
    }
    canonical.setAttribute("href", SEO_URL);

    const graph = {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "Person",
          "@id": `${SEO_URL}#santiago-weber`,
          name: "Santiago Weber",
          jobTitle: "Productor musical",
          description:
            "Productor musical, compositor y artista en Madrid. Música urbana y fusión de géneros.",
          url: SEO_URL,
          knowsAbout: [
            "Producción musical",
            "Songwriting",
            "Dirección creativa",
            "Afrobeat",
            "Pop",
            "Trap",
            "R&B",
            "House",
            "Reggaetón",
          ],
          address: {
            "@type": "PostalAddress",
            addressLocality: "Madrid",
            addressRegion: "Madrid",
            addressCountry: "ES",
          },
        },
        {
          "@type": "ProfessionalService",
          "@id": `${SEO_URL}#estudio`,
          name: "Santiago Weber · Producción musical",
          description:
            "Producción musical, dirección creativa y estrategia de lanzamiento para artistas.",
          url: SEO_URL,
          areaServed: { "@type": "City", name: "Madrid" },
          serviceType: [
            "Producción musical",
            "Dirección creativa",
            "Estrategia de lanzamiento",
            "Songwriting",
          ],
          provider: { "@id": `${SEO_URL}#santiago-weber` },
        },
      ],
    };

    const faq = {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: FAQ_ITEMS.map((item) => ({
        "@type": "Question",
        name: item.q,
        acceptedAnswer: { "@type": "Answer", text: item.a },
      })),
    };

    const scripts = [graph, faq];

    if (vimeoUrl) {
      scripts.push({
        "@context": "https://schema.org",
        "@type": "VideoObject",
        name: "Santiago Weber, productor musical en Madrid",
        description: SEO_DESCRIPTION,
        uploadDate: "2026-05-24",
        embedUrl: vimeoUrl,
        contentUrl: vimeoUrl,
        inLanguage: "es-ES",
        ...(thumbnailUrl ? { thumbnailUrl: [thumbnailUrl] } : {}),
        publisher: { "@id": `${SEO_URL}#santiago-weber` },
      });
    }

    const nodes = scripts.map((data) => {
      const script = document.createElement("script");
      script.type = "application/ld+json";
      script.text = JSON.stringify(data);
      document.head.appendChild(script);
      return script;
    });

    return () => {
      document.title = previousTitle;
      touched.forEach(({ tag, previous }) => {
        if (previous === null) tag.remove();
        else tag.setAttribute("content", previous);
      });
      if (previousCanonical === null) canonical.remove();
      else canonical.setAttribute("href", previousCanonical);
      nodes.forEach((node) => node.remove());
    };
  }, [vimeoUrl, thumbnailUrl]);
}
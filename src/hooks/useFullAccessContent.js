import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { normalizeSectionOrder } from "@/lib/fullAccessSections";
import { PODCAST_DEFAULTS } from "@/lib/podcastDefaults";
import {
  FA_DEFAULTS,
  FA_BLOCKS,
  FA_STATS_FALLBACK,
  FA_PROJECTS_FALLBACK,
  FA_STAGES,
} from "@/lib/fullAccessDefaults";

const byOrder = (a, b) => (a.order ?? 0) - (b.order ?? 0);

const fallbackBlocks = (group) =>
  (FA_BLOCKS[group] || []).map((item, index) => ({
    id: `fallback-${group}-${index}`,
    group,
    order: index,
    ...(typeof item === "string" ? { text: item } : item),
  }));

async function loadContent() {
  const [
    settingsList,
    stats,
    projects,
    demos,
    stages,
    configs,
    artists,
    testimonials,
    podcastList,
    blocks,
  ] = await Promise.all([
    base44.entities.FullAccessSettings.list("-created_date", 1),
    base44.entities.FullAccessStat.list("order"),
    base44.entities.FullAccessProject.list("order"),
    base44.entities.DemoCase.list("order"),
    base44.entities.FullAccessStage.list("order"),
    base44.entities.LandingConfig.list(),
    base44.entities.StartArtist.list("order"),
    base44.entities.Testimonial.list("order"),
    base44.entities.FullAccessPodcast.list("-created_date", 1),
    base44.entities.StartBlock.list("order"),
  ]);

  const saved = settingsList?.[0] || {};
  const settings = { ...FA_DEFAULTS };
  Object.entries(saved).forEach(([key, value]) => {
    if (value !== "" && value !== null && value !== undefined) settings[key] = value;
  });
  // Los vídeos y el hero deben poder vaciarse desde el editor: nunca se
  // vuelve al valor antiguo por defecto.
  [
    "preview_video_url",
    "vimeo_url",
    "studio_video_url",
    "hero_title",
    "hero_subtitle",
    "hero_note",
    "hero_eyebrow",
    "behind_bio",
    "behind_credit",
  ].forEach((key) => {
    if (saved[key] !== undefined && saved[key] !== null) settings[key] = saved[key] || "";
  });

  const visibleStats = (stats || []).filter((s) => s.is_visible !== false).sort(byOrder);
  const visibleProjects = (projects || []).filter((p) => p.is_visible !== false).sort(byOrder);
  const visibleDemos = (demos || []).filter((d) => d.is_visible !== false).sort(byOrder);
  const visibleStages = (stages || []).filter((s) => s.is_visible !== false).sort(byOrder);
  const visibleArtists = (artists || []).filter((a) => a.is_visible !== false).sort(byOrder);

  const visibleBlocks = (blocks || []).filter((b) => b.is_visible !== false).sort(byOrder);
  const group = (key) => {
    const list = visibleBlocks.filter((b) => b.group === key);
    return list.length ? list : fallbackBlocks(key);
  };

  return {
    settings,
    stats: visibleStats.length ? visibleStats : FA_STATS_FALLBACK,
    projects: visibleProjects.length ? visibleProjects : FA_PROJECTS_FALLBACK,
    demos: visibleDemos,
    stages: visibleStages.length ? visibleStages : FA_STAGES,
    artists: visibleArtists,
    blocks: {
      suena: group("suena"),
      cabana: group("cabana"),
      caracteristica: group("caracteristica"),
    },
    collabLogos: settings.collab_logos?.length > 0 ? settings.collab_logos : configs?.[0]?.brand_logos || [],
    testimonials: (testimonials || []).filter((item) => item.is_visible !== false).sort(byOrder),
    podcast: podcastList?.[0] || null,
  };
}

export default function useFullAccessContent() {
  const { data, isLoading } = useQuery({
    queryKey: ["full-access-content"],
    queryFn: loadContent,
    // El hero nunca debe pintar contenido antiguo: siempre se lee la versión actual.
    staleTime: 0,
    gcTime: 0,
    refetchOnMount: "always",
  });

  return {
    loading: isLoading,
    settings: data?.settings || FA_DEFAULTS,
    stats: data?.stats || FA_STATS_FALLBACK,
    projects: data?.projects || FA_PROJECTS_FALLBACK,
    demos: data?.demos || [],
    stages: data?.stages || FA_STAGES,
    artists: data?.artists || [],
    blocks: data?.blocks || {
      suena: fallbackBlocks("suena"),
      cabana: fallbackBlocks("cabana"),
      caracteristica: fallbackBlocks("caracteristica"),
    },
    collabLogos: data?.collabLogos || [],
    testimonials: data?.testimonials || [],
    podcast: { ...PODCAST_DEFAULTS, ...(data?.podcast || {}) },
    sectionOrder: normalizeSectionOrder(data?.settings?.section_order),
  };
}
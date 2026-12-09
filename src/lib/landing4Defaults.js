// Contenido por defecto de la landing pública (/) y del editor.
// La página lee de la entidad LandingPage; esto se usa cuando aún no hay registro.

const M = {
  heroVideo:
    "https://base44.app/api/apps/6966ddf48947f217e81ea27c/files/mp/public/6966ddf48947f217e81ea27c/8744e420f_weberxzcruz.mp4",
  still:
    "https://base44.app/api/apps/6966ddf48947f217e81ea27c/files/mp/public/6966ddf48947f217e81ea27c/de2d3f461_Still2026-05-24133616_241.jpg",
  session:
    "https://base44.app/api/apps/6966ddf48947f217e81ea27c/files/mp/public/6966ddf48947f217e81ea27c/cc5bb0b04_DSC05215.jpeg",
  studio:
    "https://media.base44.com/images/public/6966ddf48947f217e81ea27c/a32a65d3c_Still2026-05-22190754_1431.jpg",
  booth:
    "https://base44.app/api/apps/6966ddf48947f217e81ea27c/files/mp/public/6966ddf48947f217e81ea27c/fb56bad92_IMG_1601.jpeg",
  kensho:
    "https://base44.app/api/apps/6966ddf48947f217e81ea27c/files/mp/public/6966ddf48947f217e81ea27c/a83833595_aaf69b2d8a3e7695696da777a9a4eedd.jpg",
  roy:
    "https://base44.app/api/apps/6966ddf48947f217e81ea27c/files/mp/public/6966ddf48947f217e81ea27c/34f6bfef2_1633bb7269cd459985dd24fba5084b09.jpg",
  zcruz:
    "https://base44.app/api/apps/6966ddf48947f217e81ea27c/files/mp/public/6966ddf48947f217e81ea27c/b2c97cf54_IMG_1180.jpeg",
  clip:
    "https://base44.app/api/apps/6966ddf48947f217e81ea27c/files/mp/public/6966ddf48947f217e81ea27c/8744e420f_weberxzcruz.mp4",
};

export const LANDING_SECTIONS = [
  { key: "servicios", label: "Servicios" },
  { key: "musica", label: "Música" },
  { key: "videos", label: "Videos" },
  { key: "estudio", label: "Estudio" },
  { key: "contacto", label: "Contacto" },
];

export const DEFAULT_LANDING = {
  seo_title: "Estudio de grabación en Madrid | Cabaña Creative",
  seo_description:
    "Estudio de grabación y producción musical en Madrid. Grabación, beatmaking, mezcla y mastering, más videoclips y contenido para artistas urbanos.",
  seo_og_image: M.still,
  logo_url:
    "https://media.base44.com/images/public/6966ddf48947f217e81ea27c/fbb1bd51e_Titulo.png",
  menu_items: [
    { label: "Música", anchor: "musica", order: 1, is_visible: true },
    { label: "Videos", anchor: "videos", order: 2, is_visible: true },
    { label: "Servicios", anchor: "servicios", order: 3, is_visible: true },
    { label: "Estudio", anchor: "estudio", order: 4, is_visible: true },
    { label: "Contacto", anchor: "contacto", order: 5, is_visible: true },
  ],

  hero_eyebrow: "Producción musical y audiovisual para artistas urbanos",
  hero_frames: [
    { top: "Todo comienza con", prefix: "tu", word: "idea.", hold_ms: 2000, order: 1 },
    { top: "Todo comienza con", prefix: "tu", word: "canción.", hold_ms: 2000, order: 2 },
    { top: "Todo comienza con", prefix: "tu", word: "catálogo.", hold_ms: 2000, order: 3 },
  ],
  hero_final_top: "La",
  hero_final_word: "Cabaña",
  hero_final_hold_ms: 3500,
  hero_subtitle:
    "Producción musical, producción audiovisual y desarrollo de artistas: del sonido a la identidad visual.",
  hero_lead: "Más que lo que se escucha.",
  hero_poster_url: M.still,
  hero_cta1_label: "Enviar mi proyecto",
  hero_cta1_link: "/admision",
  hero_cta2_label: "Ver cómo trabajamos",
  hero_cta2_link: "#servicios",
  hero_media: [
    {
      url: M.clip,
      type: "video",
      poster_url: M.still,
      mobile_url: "",
      alt: "Sesión de grabación en el estudio de Cabaña Creative en Madrid",
      order: 1,
      is_visible: true,
    },
    {
      url: M.still,
      type: "image",
      poster_url: "",
      mobile_url: "",
      alt: "Estudio de grabación en Madrid, sala de producción de Cabaña Creative",
      order: 2,
      is_visible: true,
    },
  ],

  sections_order: ["servicios", "musica", "videos", "estudio", "contacto"],
  sections_hidden: [],

  servicios_title: "Del sonido a la imagen",
  servicios_intro:
    "Cabaña Creative es una productora de música y vídeo con estudio de grabación en Madrid.",
  service_cards: [
    {
      title: "Grabación y producción musical",
      description: "Graba en el estudio y lleva tu canción de la idea al master.",
      media_url: M.session,
      media_type: "image",
      poster_url: "",
      alt: "Sesión de grabación en el estudio de Cabaña Creative en Madrid",
      link: "#musica",
      order: 1,
      is_visible: true,
    },
    {
      title: "Beatmaking y diseño de sonido",
      description: "Instrumentales exclusivos y una identidad sonora propia.",
      media_url: M.roy,
      media_type: "image",
      poster_url: "",
      alt: "Producción musical y beatmaking en el estudio de Cabaña Creative en Madrid",
      link: "#musica",
      order: 2,
      is_visible: true,
    },
    {
      title: "Mix y mastering",
      description: "Mezcla y masterización listas para plataformas.",
      media_url: M.kensho,
      media_type: "image",
      poster_url: "",
      alt: "Mezcla y mastering en el estudio de producción musical de Cabaña Creative",
      link: "#musica",
      order: 3,
      is_visible: true,
    },
    {
      title: "Videoclips y contenido",
      description: "Videoclips, contenido vertical para redes y dirección visual.",
      media_url: M.clip,
      media_type: "video",
      poster_url: M.zcruz,
      alt: "Rodaje de videoclip de Cabaña Creative en Madrid",
      link: "#videos",
      order: 4,
      is_visible: true,
    },
  ],

  musica_title: "Producción musical",
  music_items: [
    {
      num: "01",
      title: "Grabación",
      text: "Voces e instrumentos en un estudio profesional de Madrid, con sesiones dirigidas por tu productor.",
      media_url: M.session,
      media_type: "image",
      spotify_url: "",
      order: 1,
      is_visible: true,
    },
    {
      num: "02",
      title: "Beatmaking",
      text: "Instrumentales exclusivos creados a tu medida, desde tus referencias y tu género.",
      media_url: "",
      media_type: "image",
      spotify_url: "",
      order: 2,
      is_visible: true,
    },
    {
      num: "03",
      title: "Diseño de sonido",
      text: "La identidad sonora de tu proyecto: texturas, sonidos propios y una paleta coherente.",
      media_url: "",
      media_type: "image",
      spotify_url: "",
      order: 3,
      is_visible: true,
    },
    {
      num: "04",
      title: "Mix y mastering",
      text: "Mezcla y masterización listas para plataformas y para sonar bien en cualquier equipo.",
      media_url: "",
      media_type: "image",
      spotify_url: "",
      order: 4,
      is_visible: true,
    },
  ],

  videos_title: "Videoclips y contenido audiovisual",
  videos_intro:
    "Grabamos, dirigimos y editamos el vídeo que acompaña a tu música, dentro del mismo estudio de producción musical en Madrid.",
  video_featured_url: M.clip,
  video_featured_poster: M.zcruz,
  video_featured_title: "Videoclip rodado y dirigido por Cabaña Creative",
  video_featured_text: "Dirección, rodaje y montaje para artistas urbanos.",
  video_items: [
    {
      title: "Videoclip",
      text: "Dirección, rodaje y montaje.",
      media_url: M.zcruz,
      media_type: "image",
      poster_url: "",
      alt: "Fotograma de videoclip grabado por Cabaña Creative en Madrid",
      link: "",
      order: 1,
      is_visible: true,
    },
    {
      title: "Contenido vertical",
      text: "Clips para redes en formato 9:16.",
      media_url: M.kensho,
      media_type: "image",
      poster_url: "",
      alt: "Contenido vertical para redes grabado en el estudio de Cabaña Creative",
      link: "",
      order: 2,
      is_visible: true,
    },
    {
      title: "Sesión de estudio",
      text: "Making of y material de estudio.",
      media_url: M.clip,
      media_type: "video",
      poster_url: M.still,
      alt: "Making of de una sesión de grabación en Cabaña Creative Madrid",
      link: "",
      order: 3,
      is_visible: true,
    },
    {
      title: "Portadas y fotografía",
      text: "Imagen de marca y artwork.",
      media_url: M.roy,
      media_type: "image",
      poster_url: "",
      alt: "Sesión de fotografía y portada de proyecto musical en Madrid",
      link: "",
      order: 4,
      is_visible: true,
    },
  ],
  video_services: [
    { title: "Videoclips", text: "Dirección, rodaje y montaje del vídeo de tu single.", order: 1, is_visible: true },
    { title: "Contenido para redes", text: "Clips verticales y material para publicar cada semana.", order: 2, is_visible: true },
    { title: "Fotografía y portadas", text: "Imagen de proyecto, artwork y sesiones de estudio.", order: 3, is_visible: true },
    { title: "Dirección visual", text: "La identidad estética de tu proyecto, del concepto al lanzamiento.", order: 4, is_visible: true },
  ],

  estudio_title: "Estudio de grabación en Madrid",
  estudio_text:
    "Un estudio de producción musical en Madrid, zona Suanzes, pensado para grabar, producir y mezclar en el mismo espacio.",
  estudio_features: [
    "Sesiones presenciales dirigidas por tu productor",
    "Monitores Kali Audio IN-8",
    "Grabación, producción y mezcla bajo un mismo techo",
    "También trabajo en remoto",
  ],
  estudio_gallery: [
    { url: M.session, alt: "Estudio de grabación en Madrid, sala de producción", order: 1, is_visible: true },
    { url: M.studio, alt: "Estudio de producción musical en Madrid, mesa de mezclas", order: 2, is_visible: true },
    { url: M.booth, alt: "Cabina de grabación de voces del estudio de grabación en Madrid", order: 3, is_visible: true },
  ],
  estudio_cta_label: "Reservar sesión de estudio",
  estudio_cta_link: "/reservas",

  contacto_title: "Cuéntame tu proyecto.",
  contacto_text:
    "Si quieres grabar, producir o lanzar música con dirección, escríbeme y vemos cómo encaja tu proyecto.",
  contacto_email: "hola@cabanacreative.es",
  contacto_whatsapp: "",
  contacto_instagram: "",
  contacto_cta1_label: "Enviar mi proyecto",
  contacto_cta1_link: "/admision",
  contacto_cta2_label: "Reservar sesión de estudio",
  contacto_cta2_link: "/reservas",
  footer_note: "",
};

const byOrder = (a, b) => (a?.order ?? 0) - (b?.order ?? 0);

function mergeList(saved, fallback) {
  if (!Array.isArray(saved) || !saved.length) return fallback.map((x) => ({ ...x }));
  return saved.slice().sort(order);
}

/** Mezcla lo guardado con los valores por defecto, campo a campo. */
export function mergeLanding(record) {
  const base = { ...DEFAULT_LANDING };
  if (!record) return base;
  Object.keys(base).forEach((key) => {
    const value = record[key];
    if (value === undefined || value === null || value === "") return;
    if (Array.isArray(base[key])) {
      if (Array.isArray(value) && value.length) base[key] = value;
      return;
    }
    base[key] = value;
  });
  base.menu_items = mergeLandingList(record.menu_items, DEFAULT_LANDING.menu_items);
  base.hero_media = mergeLandingList(record.hero_media, DEFAULT_LANDING.hero_media);
  base.service_cards = mergeLandingList(record.service_cards, DEFAULT_LANDING.service_cards);
  base.music_items = mergeLandingList(record.music_items, DEFAULT_LANDING.music_items);
  base.video_items = mergeLandingList(record.video_items, DEFAULT_LANDING.video_items);
  base.video_services = mergeLandingList(record.video_services, DEFAULT_LANDING.video_services);
  base.estudio_gallery = mergeLandingList(record.estudio_gallery, DEFAULT_LANDING.estudio_gallery);
  base.hero_frames = mergeLandingList(record.hero_frames, DEFAULT_LANDING.hero_frames);
  if (!Array.isArray(record.sections_order) || !record.sections_order.length) {
    base.sections_order = DEFAULT_LANDING.sections_order.slice();
  }
  base.sections_hidden = Array.isArray(record.sections_hidden) ? record.sections_hidden : [];
  return base;
}

const order = (a, b) => (a.order ?? 0) - (b.order ?? 0);

function mergeLandingList(saved, fallback) {
  return Array.isArray(saved) && saved.length
    ? saved.slice().sort(order)
    : fallback.map((x) => ({ ...x }));
}
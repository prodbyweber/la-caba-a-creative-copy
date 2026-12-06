export const FA_DEFAULTS = {
  hero_image_url:
    "https://base44.app/api/apps/6966ddf48947f217e81ea27c/files/mp/public/6966ddf48947f217e81ea27c/de2d3f461_Still2026-05-24133616_241.jpg",
  hero_eyebrow: "Cabaña Full Access",
  hero_kicker: "Programa de desarrollo artístico",
  hero_title:
    "En 90 días, de canciones sueltas a un catálogo que ponga tu sonido en el mapa.",
  hero_subtitle: "Producción musical, dirección creativa y estrategia de lanzamiento.",
  hero_note: "Al terminar el vídeo se desbloquea el envío de tu proyecto.",
  vimeo_url: "https://player.vimeo.com/video/1250103284?h=1204b00d26",
  vimeo_poster_url:
    "https://base44.app/api/apps/6966ddf48947f217e81ea27c/files/mp/public/6966ddf48947f217e81ea27c/de2d3f461_Still2026-05-24133616_241.jpg",
  preview_video_url: "",
  studio_video_url: "",
  artists_autoplay: true,
  unlock_seconds: 249,
  gate_seconds: 65,
  gate_title: "Antes de continuar, queremos conocerte.",
  gate_text:
    "Déjanos tu nombre y tu correo para guardar tu progreso y abrirte la sesión de admisión.",
  stats_title: "Trayectoria",
  stats_intro:
    "Music producer, songwriter, creative director y fundador de Cabaña Creative.",
  artists_eyebrow: "Respaldo",
  artists_title: "Artistas que han confiado en mí",
  artists_subtitle: "Del primer demo al master final",
  demo_eyebrow: "Demo & Master",
  brands_title: "Colaboraciones",
  collab_speed: 40,
  collab_direction: "left",
  collab_logo_size: 72,
  collabs_title: "Marcas con las que he colaborado",
  behind_title: "Quién soy",
  behind_bio:
    "Soy productor musical, artista y songwriter de Venezuela, radicado en Madrid. Mi especialidad es la música urbana y la fusión de géneros como afrobeat, pop, trap, R&B, house y reggaetón.",
  behind_credit: "JBL x Martin Garrix Academy",
  demo_title: "Del demo al master",
  demo_subtitle: "Escucha cómo una idea se convierte en una producción terminada.",
  testimonials_title: "Experiencias que dejan huella",
  testimonials_subtitle: "Lo que dicen los artistas",
  projects_title: "Selected Projects",
  projects_subtitle:
    "Una selección de proyectos en los que he participado desde la producción musical y la composición.",
  method_title: "Cómo trabajo contigo",
  method_subtitle: "Tres etapas, de tu sonido a tu lanzamiento",
  form_intro:
    "Tu proyecto merece una dirección propia. El siguiente paso es conocer tu música.",
  booking_duration: 30,
  booking_days_ahead: 21,
  booking_start_hour: 10,
  booking_end_hour: 19,
  booking_timezone: "Europe/Madrid",
  confirm_title: "Sesión confirmada.",
  confirm_text:
    "Nos vemos pronto. Ya tenemos tu proyecto y estamos preparados para conocerlo mejor.",
};

export const FA_STATS_FALLBACK = [
  { value: 7, prefix: "+", suffix: "", label: "Años de experiencia", note: "" },
  { value: 100, prefix: "+", suffix: "", label: "Artistas desarrollados", note: "" },
  { value: 1, prefix: "+", suffix: "M", label: "Reproducciones", note: "" },
  { value: 30, prefix: "+", suffix: "", label: "Países", note: "" },
];

export const FA_BLOCKS = {
  suena: [
    "Usas beats genéricos de YouTube y tu sonido se parece al de todos.",
    "Quieres mezclar géneros, pero no sabes cómo hacerlo sin perder tu identidad.",
    "Tu imagen no cuenta lo que cuenta tu música: no tienes una identidad visual editorial.",
    "Creces solo: sin una red de artistas y creadores con quien conectar, tu proyecto no avanza.",
  ],
  cabana: [
    "Un sonido propio, producido contigo uno a uno.",
    "Fusión de géneros con criterio, sin perder quién eres.",
    "Identidad artística y visual con dirección editorial.",
    "Una red de artistas y creadores con quien conectar y crecer.",
  ],
  caracteristica: [
    { icon: "compass", text: "Desarrollo artístico con estrategia a tu medida" },
    {
      icon: "grid",
      text: "Tu panel de artista para gestionar tu catálogo y desarrollar tu sonido",
    },
    { icon: "users", text: "Una red de artistas y creadores para conectar y crecer" },
    {
      icon: "layers",
      text: "Tres etapas, de tu sonido a tu lanzamiento: explorar, descubrir y lanzar",
    },
  ],
};

export const FA_PROJECTS_FALLBACK = [
  {
    artist: "Zcruz",
    song: "Feelingmancia",
    credit: "Productor",
    youtube_url: "https://www.youtube.com/watch?v=Uikq-IQmAkk",
  },
  {
    artist: "MAYO",
    song: "Nada Bby",
    credit: "Compositor",
    youtube_url: "https://www.youtube.com/watch?v=VWWYkeZqIgU",
  },
  {
    artist: "YADAM",
    song: "Pórtate Bien",
    credit: "Productor y compositor",
    youtube_url: "https://www.youtube.com/watch?v=XNgI1XU7JCY",
  },
  {
    artist: "DL CASTiLLO",
    song: "U",
    credit: "Crédito pendiente de confirmar",
    youtube_url: "https://www.youtube.com/watch?v=gTYQtDvMbR8",
  },
];

export const FA_STAGES = [
  {
    num: "01",
    key: "explorar",
    title: "Encuentra tu sonido.",
    text: "Exploramos ritmos, géneros y referencias para encontrar combinaciones que puedan darle personalidad a tu proyecto.",
    items: [
      "Exploración de géneros",
      "Ritmos e instrumentales",
      "Beat Store de Cabaña",
      "Referencias",
      "Sonidos y texturas",
      "Influencias",
      "Dirección sonora inicial",
    ],
    result:
      "Una dirección sonora inicial y una selección de ideas con potencial para desarrollar.",
  },
  {
    num: "02",
    key: "descubrir",
    title: "Dale forma a tu sonido y conviértelo en canciones.",
    text: "Desarrollamos tus ideas mediante sesiones presenciales uno a uno, producción musical, composición y trabajo vocal.",
    items: [
      "Flow Camp",
      "Beatmaking",
      "Producción musical",
      "Melodías y armonías",
      "Composición",
      "Estructuras",
      "Producción vocal",
      "Grabación",
      "Selección de tomas",
      "Arreglos",
      "Diseño sonoro",
      "Dirección creativa",
    ],
    result: "Canciones desarrolladas con una dirección artística y sonora coherente.",
  },
  {
    num: "03",
    key: "lanzar",
    title: "Prepara tu música para llegar al mundo.",
    text: "Organizamos tu catálogo y construimos una dirección para tus próximos lanzamientos.",
    items: [
      "Organización del catálogo",
      "Selección de canciones",
      "Coherencia del proyecto",
      "Planificación de lanzamientos",
      "Conceptos creativos",
      "Referencias visuales",
      "Estrategia de contenido",
      "Calendario",
      "Materiales para distribución",
      "Hoja de ruta",
    ],
    result: "Un catálogo organizado y una dirección clara para presentar tu música al mercado.",
  },
];

export const FA_GENRES = [
  "Reggaetón",
  "Latin Urban",
  "Afrobeats",
  "Trap",
  "R&B",
  "Pop",
  "House",
  "Dancehall",
  "Flamenco",
  "Otro",
];
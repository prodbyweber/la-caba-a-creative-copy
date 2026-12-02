import React, { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { Music2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import ExploreSearchBar from "@/components/explorar/ExploreSearchBar";
import SectionHeading from "@/components/explorar/SectionHeading";
import ArtistsRail from "@/components/explorar/ArtistsRail";
import SongCard from "@/components/explorar/SongCard";
import MediaRow from "@/components/explorar/MediaRow";
import VideoRail from "@/components/explorar/VideoRail";
import Top10Row from "@/components/explorar/Top10Row";
import BeatCard from "@/components/beats/BeatCard";
import BeatExpandedPanel from "@/components/beats/BeatExpandedPanel";
import MobileBottomNav from "@/components/dashboard/MobileBottomNav";
import ArtistProfileModal from "@/components/explorar/ArtistProfileModal";
import UserProfilePanel from "@/components/explorar/UserProfilePanel";
import PricingModal from "@/components/explorar/PricingModal";
import ParaTiFeed from "@/components/explorar/ParaTiFeed";
import { ExplorarProvider } from "@/context/ExplorarContext.jsx";
import GlobalModals from "@/components/explorar/GlobalModals";
import { useGlobalAudio } from "@/context/GlobalAudioContext";
import { useBeatPlayer } from "@/hooks/useBeatPlayer";
import { buildGenreRows } from "@/lib/genreRows";

const LEGACY_TRENDING_LABEL = "En Tendencia";

export default function Explorar() {
  const navigate = useNavigate();
  const { playQueue, playingTrack, isPlaying, pauseTrack, resumeTrack } = useGlobalAudio();
  const { toggle: toggleBeat } = useBeatPlayer();

  const [selectedArtist, setSelectedArtist] = useState(null);
  const [openBeat, setOpenBeat] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [search, setSearch] = useState("");
  const [profileOpen, setProfileOpen] = useState(false);
  const [showPricingModal, setShowPricingModal] = useState(false);
  const [showParaTi, setShowParaTi] = useState(
    () => new URLSearchParams(window.location.search).get("parati") === "1"
  );
  const [guestLocked, setGuestLocked] = useState(false);

  useEffect(() => {
    base44.auth
      .me()
      .then((u) => {
        setCurrentUser(u);
        setAuthChecked(true);
      })
      .catch(() => setAuthChecked(true));
  }, []);

  const { data: items = [], isLoading: loadingItems } = useQuery({
    queryKey: ["explorar-items"],
    queryFn: () => base44.entities.ExplorarItem.filter({ is_active: true }),
    enabled: authChecked,
  });

  const { data: artists = [] } = useQuery({
    queryKey: ["explorar-artists"],
    queryFn: () => base44.entities.Artist.filter({ status: "Active" }),
    enabled: authChecked,
  });

  const { data: projects = [] } = useQuery({
    queryKey: ["explorar-projects"],
    queryFn: () => base44.entities.Project.list("-created_date", 30),
    enabled: authChecked,
  });

  const { data: tracks = [] } = useQuery({
    queryKey: ["explorar-public-tracks"],
    queryFn: () => base44.entities.Track.filter({ is_public: true }),
    enabled: authChecked,
  });

  const { data: beats = [] } = useQuery({
    queryKey: ["beats-public"],
    queryFn: async () => {
      const all = await base44.entities.Beat.filter({ status: "Publicado" });
      return all.filter((b) => !b.archived);
    },
    enabled: authChecked,
  });

  const { data: demos = [] } = useQuery({
    queryKey: ["explorar-demos"],
    queryFn: async () => {
      const all = await base44.entities.DemoCase.list("order");
      return all.filter((d) => d.is_visible !== false && (d.demo_audio_url || d.master_audio_url));
    },
    enabled: authChecked,
  });

  const { data: explorarSections = [] } = useQuery({
    queryKey: ["explorar-sections"],
    queryFn: () => base44.entities.ExplorarSection.list("order"),
    enabled: authChecked,
  });

  const { data: sectionAssignments = [] } = useQuery({
    queryKey: ["section-assignments"],
    queryFn: () => base44.entities.SectionAssignment.list("order"),
    enabled: authChecked,
  });

  const { data: landingConfig } = useQuery({
    queryKey: ["landingConfig"],
    queryFn: async () => {
      const configs = await base44.entities.LandingConfig.list();
      return configs.length > 0 ? configs[0] : null;
    },
    enabled: authChecked,
  });

  const guestBlocked = landingConfig?.explorar_guest_blocked === true;

  useEffect(() => {
    if (!authChecked || currentUser || !guestBlocked) return;
    const alreadyShown = sessionStorage.getItem("pricing_modal_shown");
    if (alreadyShown) {
      setGuestLocked(true);
      return;
    }
    const timer = setTimeout(() => {
      setShowPricingModal(true);
      sessionStorage.setItem("pricing_modal_shown", "1");
    }, 6000);
    return () => clearTimeout(timer);
  }, [authChecked, currentUser, guestBlocked]);

  const publicTracks = useMemo(() => tracks.filter((t) => t.audio_file_url), [tracks]);

  const mapItemToCard = (item) => {
    const artist = artists.find((a) => a.id === item.artist_id);
    return {
      id: item.id,
      title: item.title,
      image: item.thumbnail_url || getYoutubeThumbnail(item.youtube_url || item.youtube_music_url),
      subtitle: item.subtitle || artist?.stageName,
      youtube_url: item.youtube_url,
      youtube_music_url: item.youtube_music_url,
      audio_file_url: item.audio_file_url,
      artist_id: item.artist_id,
      raw: item,
    };
  };

  const allCards = useMemo(() => items.map(mapItemToCard), [items, artists]);

  // Tendencia: se mantiene el ranking existente tal cual.
  const trending = useMemo(() => {
    const top10Section = explorarSections.find(
      (s) => s.section_type === "top10" && s.is_active !== false
    );
    if (top10Section) {
      const ids = sectionAssignments
        .filter((a) => a.section_id === top10Section.id)
        .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
        .map((a) => a.item_id);
      const cards = ids
        .map((id) => items.find((i) => i.id === id && i.is_active !== false))
        .filter(Boolean)
        .map(mapItemToCard);
      if (cards.length > 0) return { title: top10Section.label || LEGACY_TRENDING_LABEL, cards };
    }
    const legacy = items
      .filter((i) => i.row_category === "trending" && i.is_active !== false)
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
      .map(mapItemToCard);
    if (legacy.length > 0) return { title: LEGACY_TRENDING_LABEL, cards: legacy };
    if (allCards.length > 0) return { title: LEGACY_TRENDING_LABEL, cards: allCards.slice(0, 10) };
    return null;
  }, [explorarSections, sectionAssignments, items, allCards]);

  // Filas por género y por fusión, con canciones y beats mezclados.
  const genreRows = useMemo(
    () => buildGenreRows({ tracks: publicTracks, beats }),
    [publicTracks, beats]
  );

  // Demos del estudio: se escuchan como canciones, con su propia portada.
  const demoItems = useMemo(
    () =>
      demos.map((d) => ({
        kind: "song",
        id: d.id,
        data: {
          id: d.id,
          title: d.song || d.artist,
          display_artist: d.artist,
          cover_url: d.cover_url,
          audio_file_url: d.demo_audio_url || d.master_audio_url,
          genre: d.genre,
          genres: d.genre ? [d.genre] : [],
        },
      })),
    [demos]
  );

  const videoItems = useMemo(
    () => items.filter((i) => i.youtube_url || i.youtube_music_url),
    [items]
  );

  const playSong = (track, queue) => {
    const list = queue && queue.length > 0 ? queue : publicTracks;
    if (playingTrack?.id === track.id) {
      if (isPlaying) pauseTrack();
      else resumeTrack();
      return;
    }
    const index = Math.max(0, list.findIndex((t) => t.id === track.id));
    playQueue(list, index);
  };

  const openSongInfo = (track) => {
    navigate(track.slug ? `/t/${track.slug}` : `/track/${track.id}`);
  };

  const searchResults = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (q.length < 2) return null;
    const songs = publicTracks.filter((t) =>
      [t.title, t.display_artist, t.genre, ...(t.genres || []), ...(t.moods || [])]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q))
    );
    const foundBeats = beats.filter((b) =>
      [
        b.title,
        b.producer,
        b.key,
        b.scale,
        b.bpm ? `${b.bpm}` : "",
        ...(b.genres || []),
        ...(b.moods || []),
      ]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q))
    );
    const mixed = [];
    for (let i = 0; i < Math.max(songs.length, foundBeats.length); i += 1) {
      if (foundBeats[i]) mixed.push({ kind: "beat", data: foundBeats[i] });
      if (songs[i]) mixed.push({ kind: "song", data: songs[i] });
    }
    return { mixed, songs, beats: foundBeats, total: songs.length + foundBeats.length };
  }, [search, publicTracks, beats]);

  if (!authChecked || loadingItems) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#121212]">
        <img
          src="https://media.base44.com/images/public/6966ddf48947f217e81ea27c/6b7c4002a_Titulo.png"
          alt="Cabaña Creative"
          className="h-16 w-16 object-contain opacity-70"
          style={{ animation: "cabana-pulse 1.6s ease-in-out infinite" }}
        />
        <style>{`
          @keyframes cabana-pulse {
            0%, 100% { opacity: 1; transform: scale(1); }
            50% { opacity: 0.55; transform: scale(0.92); }
          }
        `}</style>
      </div>
    );
  }

  const hasContent =
    artists.length > 0 ||
    Boolean(trending) ||
    genreRows.length > 0 ||
    demoItems.length > 0 ||
    videoItems.length > 0;

  return (
    <ExplorarProvider>
      <GlobalModals />
      <div className="min-h-screen overflow-x-hidden bg-[#121212] pb-28 text-white">
        <ExploreSearchBar
          value={search}
          onChange={setSearch}
          currentUser={currentUser}
          onProfileOpen={() => setProfileOpen(true)}
        />

        <div className="mx-auto w-full max-w-7xl px-4 pt-6 sm:px-10">
          <h1 className="sr-only">Explorar</h1>

          {searchResults ? (
            /* ── Resultados de búsqueda ───────────────────────────── */
            <section>
              <div className="flex items-end justify-between gap-4">
                <div>
                  <h2
                    className="text-2xl font-black text-white sm:text-3xl"
                    style={{ letterSpacing: "-0.03em" }}
                  >
                    Resultados
                  </h2>
                  <p className="mt-1.5 text-xs text-white/35">
                    {searchResults.total} coincidencias para “{search.trim()}”
                  </p>
                </div>
              </div>

              {searchResults.total === 0 ? (
                <div className="py-24 text-center">
                  <Music2 className="mx-auto mb-3 h-7 w-7 text-white/15" />
                  <p className="text-sm text-white/35">Sin resultados para “{search.trim()}”</p>
                </div>
              ) : (
                <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
                  {searchResults.mixed.map((entry, i) =>
                    entry.kind === "beat" ? (
                      <BeatCard
                        key={`b-${entry.data.id}`}
                        beat={entry.data}
                        index={i}
                        showTags
                        onPlay={toggleBeat}
                        onOpen={setOpenBeat}
                        listBeats={searchResults.beats}
                      />
                    ) : (
                      <SongCard
                        key={`s-${entry.data.id}`}
                        track={entry.data}
                        index={i}
                        showTags
                        isCurrent={playingTrack?.id === entry.data.id}
                        isPlaying={isPlaying}
                        onPlay={(track) => playSong(track, searchResults.songs)}
                        onInfo={openSongInfo}
                      />
                    )
                  )}
                </div>
              )}
            </section>
          ) : (
            <>
              {/* ── Artistas Cabaña ─────────────────────────────────── */}
              {artists.length > 0 && (
                <section>
                  <SectionHeading
                    eyebrow="La casa"
                    title="Artistas Cabaña"
                    subtitle="Voces del sello con canciones listas para escuchar."
                  />
                  <div className="mt-5">
                    <ArtistsRail
                      artists={artists}
                      tracks={publicTracks}
                      onOpenArtist={setSelectedArtist}
                    />
                  </div>
                </section>
              )}

              {/* ── Ranking de tendencia ────────────────────────────── */}
              {trending && (
                <section className="mt-10 -mx-4 sm:-mx-10">
                  <Top10Row
                    title={trending.title}
                    items={trending.cards}
                    onItemClick={() => {}}
                    artists={artists}
                    currentUser={currentUser}
                    allItems={allCards}
                  />
                </section>
              )}

              {/* ── Filas por género y fusión ───────────────────────── */}
              {genreRows.map((row) => (
                <MediaRow
                  key={row.key}
                  title={row.title}
                  eyebrow={row.type === "fusion" ? "Fusión" : "Género"}
                  count={row.count}
                  items={row.items}
                  playingTrack={playingTrack}
                  isPlaying={isPlaying}
                  onPlayBeat={toggleBeat}
                  onPlaySong={playSong}
                  onOpenBeat={setOpenBeat}
                  onOpenSong={openSongInfo}
                />
              ))}

              {/* ── Demos del estudio ───────────────────────────────── */}
              {demoItems.length > 0 && (
                <MediaRow
                  title="Demos"
                  eyebrow="Estudio"
                  count={demoItems.length}
                  items={demoItems}
                  playingTrack={playingTrack}
                  isPlaying={isPlaying}
                  onPlaySong={playSong}
                  onOpenSong={openSongInfo}
                />
              )}

              {/* ── Vídeos ──────────────────────────────────────────── */}
              {videoItems.length > 0 && (
                <section className="mt-12">
                  <div
                    className="h-px w-full"
                    style={{
                      background:
                        "linear-gradient(90deg, rgba(255,255,255,0.14), rgba(255,255,255,0.03) 55%, rgba(255,255,255,0))",
                    }}
                  />
                  <div className="mt-6">
                    <SectionHeading eyebrow="Vídeo" title="Vídeos de la casa" />
                  </div>
                  <div className="-mx-4 mt-4 sm:-mx-10 sm:px-10">
                    <VideoRail items={videoItems} currentUser={currentUser} allItems={allCards} />
                  </div>
                </section>
              )}

              {!hasContent && (
                <div className="py-24 text-center">
                  <Music2 className="mx-auto mb-3 h-7 w-7 text-white/15" />
                  <p className="text-sm text-white/35">Todavía no hay contenido publicado.</p>
                </div>
              )}
            </>
          )}
        </div>

        {/* Ficha del beat */}
        <AnimatePresence>
          {openBeat && (
            <BeatExpandedPanel
              beat={openBeat}
              onClose={() => setOpenBeat(null)}
              active={playingTrack?.beat_id === openBeat.id}
              isPlaying={isPlaying}
              onPlay={() => toggleBeat(openBeat, beats)}
            />
          )}
        </AnimatePresence>

        {/* Perfil de artista */}
        <AnimatePresence>
          {selectedArtist && (
            <ArtistProfileModal
              artist={selectedArtist}
              projects={projects.filter((p) => p.artist_id === selectedArtist.id)}
              tracks={tracks.filter(
                (t) => projects.some((p) => p.artist_id === selectedArtist.id && p.id === t.project_id)
              )}
              onClose={() => setSelectedArtist(null)}
            />
          )}
        </AnimatePresence>

        {/* Panel de perfil */}
        <AnimatePresence>
          {profileOpen && currentUser && (
            <UserProfilePanel currentUser={currentUser} onClose={() => setProfileOpen(false)} />
          )}
        </AnimatePresence>

        {/* Bloqueo de invitado (solo si explorar_guest_blocked está activo) */}
        <AnimatePresence>
          {!currentUser && guestBlocked && guestLocked && !showPricingModal && (
            <motion.div
              key="guest-lock"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8 }}
              className="fixed inset-0 z-[700] flex items-end justify-center px-4 pb-8"
              style={{
                backdropFilter: "blur(8px)",
                WebkitBackdropFilter: "blur(8px)",
                background: "rgba(0,0,0,0.55)",
                pointerEvents: "all",
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 0.5 }}
                className="flex flex-col items-center gap-3 rounded-2xl px-5 py-3.5 sm:flex-row"
                style={{
                  background: "rgba(8,8,9,0.95)",
                  border: "1px solid rgba(255,255,255,0.08)",
                  boxShadow: "0 8px 40px rgba(0,0,0,0.6)",
                }}
              >
                <div className="text-center sm:text-left">
                  <p className="text-xs font-black text-white" style={{ letterSpacing: "-0.02em" }}>
                    Regístrate para acceder
                  </p>
                  <p className="mt-0.5 text-[10px] text-white/35">Contenido exclusivo para miembros</p>
                </div>
                <div className="flex flex-shrink-0 items-center gap-2">
                  <button
                    onClick={() => base44.auth.redirectToLogin(window.location.href)}
                    className="rounded-xl px-4 py-2 text-xs font-bold text-black transition-all hover:scale-[1.03]"
                    style={{ background: "white" }}
                  >
                    Empieza gratis
                  </button>
                  <button
                    onClick={() => setShowPricingModal(true)}
                    className="rounded-xl px-4 py-2 text-xs font-semibold text-white/60 transition-colors hover:text-white"
                    style={{ background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.1)" }}
                  >
                    Ver planes
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {showPricingModal && guestBlocked && (
            <PricingModal
              onClose={() => {
                setShowPricingModal(false);
                setGuestLocked(true);
              }}
            />
          )}
        </AnimatePresence>

        <AnimatePresence>
          {showParaTi && (
            <ParaTiFeed
              currentUser={currentUser}
              onClose={() => {
                setShowParaTi(false);
                const url = new URL(window.location.href);
                url.searchParams.delete("parati");
                window.history.replaceState({}, "", url.toString());
              }}
            />
          )}
        </AnimatePresence>

        <MobileBottomNav />
      </div>
    </ExplorarProvider>
  );
}

function getYoutubeThumbnail(url) {
  if (!url) return null;
  const match = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|v\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
  if (!match) return null;
  return `https://img.youtube.com/vi/${match[1]}/hqdefault.jpg`;
}
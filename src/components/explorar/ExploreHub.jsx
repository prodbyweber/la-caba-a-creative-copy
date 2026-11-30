import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { Users, Handshake, Sparkles, Play, ChevronDown } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useGlobalAudio } from "@/context/GlobalAudioContext";

const CARDS = [
  {
    key: "comunidad",
    icon: Users,
    title: "Comunidad",
    text: "Conoce artistas y descubre sus proyectos.",
    tint: "linear-gradient(135deg,#3a2a24,#0d0d0e)",
  },
  {
    key: "colaboraciones",
    icon: Handshake,
    title: "Colaboraciones",
    text: "Encuentra productores, compositores y artistas.",
    tint: "linear-gradient(135deg,#1e2a33,#0d0d0e)",
  },
  {
    key: "editorial",
    icon: Sparkles,
    title: "Editorial",
    text: "Selecciones musicales y proyectos destacados.",
    tint: "linear-gradient(135deg,#2f2320,#0d0d0e)",
  },
];

export default function ExploreHub() {
  const [open, setOpen] = useState("comunidad");
  const { playQueue, playingTrack, isPlaying, pauseTrack, resumeTrack } = useGlobalAudio();

  const { data: tracks = [] } = useQuery({
    queryKey: ["explore-public-tracks"],
    queryFn: () => base44.entities.Track.filter({ is_public: true }),
  });

  const { data: artists = [] } = useQuery({
    queryKey: ["explore-artists"],
    queryFn: () => base44.entities.Artist.list("-created_date", 40),
  });

  const { data: profiles = [] } = useQuery({
    queryKey: ["explore-profiles"],
    queryFn: () => base44.entities.UserProfile.list("-created_date", 60),
  });

  const publicTracks = tracks.filter((t) => t.audio_file_url);
  const creators = profiles.filter((p) =>
    ["Productor", "Artista", "Creador de contenido"].includes(p.creator_type)
  );

  const play = (track) => {
    if (playingTrack?.id === track.id) {
      if (isPlaying) pauseTrack();
      else resumeTrack();
      return;
    }
    const index = Math.max(0, publicTracks.findIndex((t) => t.id === track.id));
    playQueue(publicTracks, index);
  };

  const lists = {
    comunidad: artists.slice(0, 8).map((a) => ({
      id: a.id,
      title: a.stageName || "Artista",
      subtitle: a.genre || "Artista de la casa",
      image: a.avatar_url,
      href: a.user_id ? null : null,
    })),
    colaboraciones: creators.slice(0, 8).map((p) => ({
      id: p.id,
      title: p.display_name || p.artist_name || p.full_name || "Creador",
      subtitle: p.creator_type || "Colaborador",
      image: p.avatar_url || p.profile_photo_url,
      href: p.username ? `/${p.username}` : null,
    })),
    editorial: publicTracks.slice(0, 8).map((t) => ({
      id: t.id,
      title: t.title || "Sin título",
      subtitle: t.display_artist || "Cabaña Creative",
      image: t.cover_url,
      track: t,
    })),
  };

  return (
    <div className="px-4 pt-5">
      <h1 className="text-[26px] font-semibold tracking-tight text-white">Explorar</h1>
      <p className="mt-1 text-[12px] text-white/35">
        Descubre música, conecta y encuentra nuevas oportunidades.
      </p>

      <div className="mt-5 space-y-2.5">
        {CARDS.map((card) => {
          const isOpen = open === card.key;
          const Icon = card.icon;
          const rows = lists[card.key] || [];
          return (
            <div key={card.key} className="overflow-hidden rounded-2xl border border-white/[0.06]" style={{ background: card.tint }}>
              <button
                onClick={() => setOpen(isOpen ? null : card.key)}
                className="flex w-full items-center gap-3 p-4 text-left"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10">
                  <Icon className="h-4 w-4 text-white/80" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[14px] font-semibold text-white">{card.title}</span>
                  <span className="mt-0.5 block text-[11px] text-white/45">{card.text}</span>
                </span>
                <ChevronDown
                  className="h-4 w-4 shrink-0 text-white/40 transition-transform"
                  style={{ transform: isOpen ? "rotate(180deg)" : "none" }}
                />
              </button>

              {isOpen && (
                <div className="border-t border-white/[0.06] px-2 pb-2">
                  {rows.length === 0 && (
                    <p className="px-2 py-4 text-[12px] text-white/30">Todavía no hay contenido público.</p>
                  )}
                  {rows.map((row) => {
                    const content = (
                      <div className="flex items-center gap-3 rounded-xl px-2 py-2 hover:bg-white/[0.04]">
                        <span className="h-9 w-9 shrink-0 overflow-hidden rounded-lg bg-white/[0.06]">
                          {row.image ? (
                            <img src={row.image} alt="" className="h-full w-full object-cover" />
                          ) : null}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[12.5px] text-white/85">{row.title}</span>
                          <span className="block truncate text-[10.5px] text-white/30">{row.subtitle}</span>
                        </span>
                        {row.track && (
                          <Play
                            onClick={(e) => {
                              e.stopPropagation();
                              e.preventDefault();
                              play(row.track);
                            }}
                            className="h-4 w-4 shrink-0 text-white/60"
                            fill="currentColor"
                          />
                        )}
                      </div>
                    );
                    return row.href ? (
                      <Link key={row.id} to={row.href}>
                        {content}
                      </Link>
                    ) : (
                      <div key={row.id}>{content}</div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
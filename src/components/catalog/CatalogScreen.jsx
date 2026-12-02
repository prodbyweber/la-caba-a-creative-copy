import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Search, SlidersHorizontal, Plus, Bell, Music2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useGlobalAudio } from "@/context/GlobalAudioContext";
import TrackTile from "./TrackTile";
import ProjectTile from "./ProjectTile";
import SongWizard from "./SongWizard";
import TrackInfoSheet from "./TrackInfoSheet";
import { FILTERS, statusOf } from "./constants";

const ORANGE = "#ff5833";

// Une resultados de varias consultas sin duplicados.
const mergeById = (lists) => {
  const map = new Map();
  lists.flat().forEach((item) => {
    if (item?.id) map.set(item.id, item);
  });
  return [...map.values()];
};

export default function CatalogScreen({ artistId, artistName, ownerEmail, ownerUserId, isReadOnly, onOpenProfile, avatarUrl }) {
  const navigate = useNavigate();
  const { playQueue, playingTrack, isPlaying, pauseTrack, resumeTrack } = useGlobalAudio();

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [showFilters, setShowFilters] = useState(false);
  const [onlyPublic, setOnlyPublic] = useState(false);
  const [showActivity, setShowActivity] = useState(false);
  const [wizardOpen, setWizardOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [newProjectIntent, setNewProjectIntent] = useState(false);
  const [infoTrack, setInfoTrack] = useState(null);

  // Solo el contenido del dueño del catálogo: su usuario, su autoría o su artista.
  // Nunca por rol ni con consultas globales.
  const ownerScoped = async (entity) => {
    const queries = [];
    if (ownerUserId) {
      queries.push(entity.filter({ owner_user_id: ownerUserId }));
      queries.push(entity.filter({ created_by_id: ownerUserId }));
    }
    if (artistId) queries.push(entity.filter({ artist_id: artistId }));
    if (queries.length === 0) return [];
    return mergeById(await Promise.all(queries));
  };

  const { data: tracks = [], refetch: refetchTracks } = useQuery({
    queryKey: ["catalog-tracks", artistId, ownerUserId],
    queryFn: () => ownerScoped(base44.entities.Track),
    enabled: !!artistId || !!ownerUserId,
  });

  const { data: projects = [], refetch: refetchProjects } = useQuery({
    queryKey: ["catalog-projects", artistId, ownerUserId],
    queryFn: () => ownerScoped(base44.entities.Project),
    enabled: !!artistId || !!ownerUserId,
  });

  const refresh = () => {
    refetchTracks();
    refetchProjects();
  };

  const filteredTracks = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tracks.filter((t) => {
      const status = statusOf(t.status).key;
      if (statusFilter !== "all" && status !== statusFilter) return false;
      if (onlyPublic && !t.is_public) return false;
      if (!q) return true;
      return (
        (t.title || "").toLowerCase().includes(q) ||
        (t.display_artist || "").toLowerCase().includes(q) ||
        (t.genre || "").toLowerCase().includes(q)
      );
    });
  }, [tracks, query, statusFilter, onlyPublic]);

  const albums = useMemo(
    () => projects.filter((p) => ["Single", "EP", "Album"].includes(p.type)),
    [projects]
  );

  const countByProject = useMemo(() => {
    const map = {};
    tracks.forEach((t) => {
      if (t.project_id) map[t.project_id] = (map[t.project_id] || 0) + 1;
    });
    return map;
  }, [tracks]);

  const recent = useMemo(
    () =>
      [...tracks]
        .sort((a, b) => new Date(b.updated_date || 0) - new Date(a.updated_date || 0))
        .slice(0, 5),
    [tracks]
  );

  const handlePlay = (track) => {
    if (playingTrack?.id === track.id) {
      if (isPlaying) pauseTrack();
      else resumeTrack();
      return;
    }
    const list = filteredTracks.filter((t) => t.audio_file_url);
    const index = Math.max(0, list.findIndex((t) => t.id === track.id));
    if (list.length === 0) return;
    playQueue(list, index);
  };

  const openCreate = () => {
    if (isReadOnly) return;
    setEditing(null);
    setWizardOpen(true);
  };

  const handleDownload = async (track) => {
    if (!track?.audio_file_url) return;
    const fileName = track.audio_file_name || `${track.title || "cancion"}.mp3`;
    try {
      const res = await fetch(track.audio_file_url);
      if (!res.ok) throw new Error("download");
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => window.URL.revokeObjectURL(url), 3000);
    } catch {
      const a = document.createElement("a");
      a.href = track.audio_file_url;
      a.download = fileName;
      a.target = "_blank";
      a.rel = "noopener";
      document.body.appendChild(a);
      a.click();
      a.remove();
    }
  };

  return (
    <div className="pb-40">
      {/* Cabecera */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[10px] font-bold uppercase text-white/30" style={{ letterSpacing: "0.3em" }}>
            Colección
          </p>
          <h1 className="mt-2 text-[26px] font-semibold leading-tight tracking-tight text-white sm:text-[32px]">
            Mi catálogo
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative">
            <button
              onClick={() => setShowActivity((v) => !v)}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white/[0.06] text-white/55"
              aria-label="Actividad reciente"
            >
              <Bell className="h-4 w-4" />
            </button>
            {showActivity && (
              <div className="absolute right-0 top-11 z-30 w-64 rounded-2xl border border-white/[0.08] bg-[#121214] p-3 shadow-2xl">
                <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-white/30">
                  Actividad reciente
                </p>
                {recent.length === 0 && <p className="text-[12px] text-white/30">Sin actividad todavía.</p>}
                {recent.map((t) => (
                  <div key={t.id} className="flex items-center gap-2 py-1.5">
                    <span className="h-1.5 w-1.5 rounded-full" style={{ background: statusOf(t.status).color }} />
                    <p className="min-w-0 flex-1 truncate text-[12px] text-white/70">{t.title || "Sin título"}</p>
                    <span className="text-[10px] text-white/25">{statusOf(t.status).label}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {onOpenProfile && (
            <button
              onClick={onOpenProfile}
              className="h-9 w-9 overflow-hidden rounded-full border border-white/10 bg-white/[0.06]"
              aria-label="Mi perfil"
            >
              {avatarUrl ? (
                <img src={avatarUrl} alt="" className="h-full w-full object-cover" />
              ) : (
                <span className="flex h-full w-full items-center justify-center text-[11px] font-semibold text-white/50">
                  {(artistName || "C").charAt(0).toUpperCase()}
                </span>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Buscar + filtro */}
      <div className="mt-4 flex items-center gap-2">
        <div className="flex flex-1 items-center gap-2 rounded-xl bg-white/[0.05] px-3.5 py-2.5">
          <Search className="h-4 w-4 text-white/30" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar canciones…"
            className="w-full bg-transparent text-[13px] text-white placeholder:text-white/25 outline-none"
          />
        </div>
        <button
          onClick={() => setShowFilters((v) => !v)}
          className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.05]"
          aria-label="Filtros"
          style={{ color: showFilters || onlyPublic ? ORANGE : "rgba(255,255,255,0.45)" }}
        >
          <SlidersHorizontal className="h-4 w-4" />
        </button>
      </div>

      {showFilters && (
        <div className="mt-2 flex gap-2">
          <button
            onClick={() => setOnlyPublic((v) => !v)}
            className="rounded-full px-3 py-1.5 text-[11px] font-medium"
            style={{
              background: onlyPublic ? "rgba(255,88,51,0.14)" : "rgba(255,255,255,0.05)",
              color: onlyPublic ? "#ff8a6a" : "rgba(255,255,255,0.45)",
            }}
          >
            Solo públicas
          </button>
        </div>
      )}

      {/* Chips de estado */}
      <div className="mt-3 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {FILTERS.map((f) => {
          const active = statusFilter === f.key;
          return (
            <button
              key={f.key}
              onClick={() => setStatusFilter(f.key)}
              className="shrink-0 rounded-full px-3.5 py-1.5 text-[12px] font-medium transition-colors"
              style={{
                background: active ? "#f1efe8" : "rgba(255,255,255,0.05)",
                color: active ? "#0a0a0b" : "rgba(255,255,255,0.5)",
              }}
            >
              {f.label}
            </button>
          );
        })}
      </div>

      {/* TRACKS */}
      <section className="mt-7 border-t border-white/[0.06] pt-5">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-[15px] font-semibold text-white">Canciones</h2>
        </div>

        {filteredTracks.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/[0.08] px-6 py-14 text-center">
            <Music2 className="mx-auto mb-4 h-7 w-7 text-white/15" />
            {tracks.length === 0 ? (
              <>
                <p className="text-[14px] font-medium text-white/70">Tu catálogo está vacío</p>
                <p className="mx-auto mt-1.5 max-w-xs text-[12px] leading-relaxed text-white/30">
                  Cuando subas tu primera canción aparecerá aquí, lista para escuchar y compartir.
                </p>
                {!isReadOnly && (
                  <button
                    onClick={openCreate}
                    className="mt-5 rounded-full border border-white/15 px-4 py-2 text-[11px] font-semibold text-white/70 transition-colors hover:border-white/35 hover:text-white"
                  >
                    Subir mi primera canción
                  </button>
                )}
              </>
            ) : (
              <p className="text-[13px] text-white/40">Ninguna canción coincide con el filtro.</p>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-3 lg:grid-cols-4">
            {filteredTracks.map((track) => (
              <TrackTile
                key={track.id}
                track={track}
                isCurrent={playingTrack?.id === track.id}
                isPlaying={isPlaying}
                onPlay={handlePlay}
                onInfo={setInfoTrack}
                onDownload={handleDownload}
              />
            ))}
          </div>
        )}
      </section>

      {/* ÁLBUMES / EPS */}
      <section className="mt-10 border-t border-white/[0.06] pt-5">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-[15px] font-semibold text-white">Álbumes y EPs</h2>
          {!isReadOnly && (
            <button
              onClick={() => {
                setEditing(null);
                setNewProjectIntent(true);
                setWizardOpen(true);
              }}
              className="flex items-center gap-1 text-[11px] font-medium text-white/45"
            >
              <Plus className="h-3.5 w-3.5" /> Nuevo proyecto
            </button>
          )}
        </div>

        {albums.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/[0.08] px-4 py-10 text-center">
            <p className="text-[13px] text-white/40">Aún no hay álbumes ni EPs.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-3 lg:grid-cols-4">
            {albums.map((project) => (
              <ProjectTile
                key={project.id}
                project={project}
                songCount={countByProject[project.id] || 0}
                onOpen={(p) => navigate(`/album/${p.id}`)}
              />
            ))}
          </div>
        )}
      </section>

      {infoTrack && (
        <TrackInfoSheet
          track={infoTrack}
          readOnly={isReadOnly}
          onClose={() => setInfoTrack(null)}
          onSaved={refresh}
        />
      )}

      <SongWizard
        open={wizardOpen}
        initial={editing}
        artistId={artistId}
        artistName={artistName}
        ownerUserId={ownerUserId}
        projects={projects}
        startWithNewProject={newProjectIntent}
        isReadOnly={isReadOnly}
        onClose={() => {
          setWizardOpen(false);
          setNewProjectIntent(false);
        }}
        onSaved={refresh}
      />
    </div>
  );
}
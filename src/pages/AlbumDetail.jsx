import React, { useMemo, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Play, Pause, Plus, MoreVertical, Trash2, Pencil, ArrowUp, ArrowDown, Globe, Lock } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useGlobalAudio } from "@/context/GlobalAudioContext";
import { statusOf } from "@/components/catalog/constants";
import SongWizard from "@/components/catalog/SongWizard";

const TYPE_LABEL = { Single: "Single", EP: "EP", Album: "Álbum" };

export default function AlbumDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { playQueue, playingTrack, isPlaying, pauseTrack, resumeTrack } = useGlobalAudio();
  const [menuFor, setMenuFor] = useState(null);
  const [editing, setEditing] = useState(null);

  const { data: project, isLoading } = useQuery({
    queryKey: ["album", id],
    queryFn: async () => {
      try {
        return await base44.entities.Project.get(id);
      } catch {
        return null;
      }
    },
    enabled: !!id,
  });

  const { data: tracks = [], refetch } = useQuery({
    queryKey: ["album-tracks", id],
    queryFn: () => base44.entities.Track.filter({ project_id: id }),
    enabled: !!id,
  });

  const ordered = useMemo(
    () => [...tracks].sort((a, b) => (a.track_number ?? 999) - (b.track_number ?? 999)),
    [tracks]
  );

  const playable = ordered.filter((t) => t.audio_file_url);

  const playAlbum = () => {
    if (playable.length === 0) return;
    if (playingTrack && ordered.some((t) => t.id === playingTrack.id)) {
      if (isPlaying) pauseTrack();
      else resumeTrack();
      return;
    }
    playQueue(playable, 0);
  };

  const playRow = (track) => {
    if (!track.audio_file_url) return;
    if (playingTrack?.id === track.id) {
      if (isPlaying) pauseTrack();
      else resumeTrack();
      return;
    }
    const index = Math.max(0, playable.findIndex((t) => t.id === track.id));
    playQueue(playable, index);
  };

  const move = async (track, direction) => {
    const index = ordered.findIndex((t) => t.id === track.id);
    const target = ordered[index + direction];
    if (!target) return;
    await base44.entities.Track.bulkUpdate([
      { id: track.id, track_number: index + 1 + direction },
      { id: target.id, track_number: index + 1 },
    ]);
    refetch();
    setMenuFor(null);
  };

  const remove = async (track) => {
    if (!window.confirm(`¿Eliminar "${track.title || "esta canción"}"?`)) return;
    await base44.entities.Track.delete(track.id);
    refetch();
    setMenuFor(null);
  };

  if (isLoading) {
    return <div className="min-h-screen bg-[#0a0a0b]" />;
  }

  if (!project) {
    return (
      <div className="min-h-screen bg-[#0a0a0b] px-5 pt-16 text-center text-white">
        <p className="text-sm text-white/40">Proyecto no encontrado.</p>
        <button onClick={() => navigate(-1)} className="mt-4 text-[12px] text-[#ff8a6a]">
          Volver
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0b] pb-32 text-white">
      <div className="px-4 pt-5 md:pl-[108px] md:pr-8">
        <button onClick={() => navigate(-1)} className="mb-5 flex h-9 w-9 items-center justify-center rounded-full bg-white/[0.06]">
          <ArrowLeft className="h-4 w-4 text-white/60" />
        </button>

        <div className="flex flex-col gap-5 sm:flex-row sm:items-end">
          <div className="aspect-square w-full max-w-[240px] overflow-hidden rounded-2xl bg-white/[0.05]">
            {project.cover_url ? (
              <img src={project.cover_url} alt={project.title} className="h-full w-full object-cover" />
            ) : (
              <div className="h-full w-full" style={{ background: "linear-gradient(150deg,#241a16,#0a0a0b)" }} />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/30">
              {TYPE_LABEL[project.type] || project.type}
            </p>
            <h1 className="mt-1.5 text-[26px] font-semibold leading-tight tracking-tight">{project.title}</h1>
            <p className="mt-1 text-[12px] text-white/35">
              {ordered.length} {ordered.length === 1 ? "canción" : "canciones"}
            </p>

            <div className="mt-4 flex items-center gap-2">
              <button
                onClick={playAlbum}
                className="flex items-center gap-2 rounded-full bg-[#ff5833] px-4 py-2.5 text-[13px] font-semibold text-[#0a0a0b]"
              >
                {isPlaying && playingTrack && ordered.some((t) => t.id === playingTrack.id) ? (
                  <Pause className="h-4 w-4" fill="currentColor" />
                ) : (
                  <Play className="h-4 w-4" fill="currentColor" />
                )}
                Reproducir álbum
              </button>
              <button
                onClick={() => setEditing({ new: true })}
                className="flex items-center gap-1.5 rounded-full border border-white/10 px-4 py-2.5 text-[13px] text-white/60"
              >
                <Plus className="h-4 w-4" /> Añadir
              </button>
            </div>
          </div>
        </div>

        {/* Lista numerada */}
        <div className="mt-7 divide-y divide-white/[0.05]">
          {ordered.length === 0 && (
            <p className="py-10 text-center text-[13px] text-white/30">Este proyecto aún no tiene canciones.</p>
          )}
          {ordered.map((track, i) => {
            const status = statusOf(track.status);
            const current = playingTrack?.id === track.id;
            return (
              <div key={track.id} className="relative flex items-center gap-3 py-2.5">
                <span className="w-4 shrink-0 text-center text-[11px] text-white/25">{i + 1}</span>
                <button
                  onClick={() => playRow(track)}
                  className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-white/[0.05]"
                >
                  {track.cover_url ? (
                    <img src={track.cover_url} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <div className="h-full w-full" style={{ background: "linear-gradient(140deg,#1c1c1e,#0a0a0b)" }} />
                  )}
                  <span className="absolute inset-0 flex items-center justify-center bg-black/35">
                    {current && isPlaying ? (
                      <Pause className="h-3.5 w-3.5 text-white" fill="currentColor" />
                    ) : (
                      <Play className="h-3.5 w-3.5 text-white" fill="currentColor" />
                    )}
                  </span>
                </button>

                <button onClick={() => setEditing(track)} className="min-w-0 flex-1 text-left">
                  <p className="truncate text-[13px] font-medium">{track.title || "Sin título"}</p>
                  <p className="truncate text-[11px] text-white/35">{track.display_artist || "—"}</p>
                  <div className="mt-1 flex items-center gap-1.5">
                    <span
                      className="rounded-full px-1.5 py-0.5 text-[9px] font-semibold"
                      style={{ background: status.bg, color: status.color }}
                    >
                      {status.label}
                    </span>
                    <span className="flex items-center gap-0.5 text-[9px] text-white/25">
                      {track.is_public ? <Globe className="h-2.5 w-2.5" /> : <Lock className="h-2.5 w-2.5" />}
                      {track.is_public ? "Pública" : "Privada"}
                    </span>
                  </div>
                </button>

                <button
                  onClick={() => setMenuFor(menuFor === track.id ? null : track.id)}
                  className="shrink-0 rounded-lg p-1.5 text-white/30"
                  aria-label="Opciones"
                >
                  <MoreVertical className="h-4 w-4" />
                </button>

                {menuFor === track.id && (
                  <div className="absolute right-0 top-12 z-20 w-40 overflow-hidden rounded-xl border border-white/10 bg-[#141416] py-1 shadow-2xl">
                    <MenuItem icon={ArrowUp} label="Subir" onClick={() => move(track, -1)} />
                    <MenuItem icon={ArrowDown} label="Bajar" onClick={() => move(track, 1)} />
                    <MenuItem icon={Pencil} label="Editar" onClick={() => { setEditing(track); setMenuFor(null); }} />
                    <MenuItem icon={Trash2} label="Eliminar" danger onClick={() => remove(track)} />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <SongWizard
        open={!!editing}
        initial={editing && !editing.new ? editing : null}
        artistId={project.artist_id}
        artistName={project.title}
        ownerUserId={project.owner_user_id}
        projects={[project]}
        onClose={() => setEditing(null)}
        onSaved={refetch}
      />
    </div>
  );
}

function MenuItem({ icon: Icon, label, onClick, danger }) {
  return (
    <button
      onClick={onClick}
      className="flex w-full items-center gap-2 px-3 py-2 text-[12px] hover:bg-white/5"
      style={{ color: danger ? "#ff6b5a" : "rgba(255,255,255,0.7)" }}
    >
      <Icon className="h-3.5 w-3.5" /> {label}
    </button>
  );
}
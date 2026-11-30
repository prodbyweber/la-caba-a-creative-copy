import React, { useEffect, useMemo, useState } from "react";
import { X, ArrowLeft, ArrowRight, Check } from "lucide-react";
import { base44 } from "@/api/base44Client";
import StepBasics from "./StepBasics";
import StepGenre from "./StepGenre";
import StepMood from "./StepMood";
import CoverPicker from "./CoverPicker";
import StepStory from "./StepStory";
import StepStatus from "./StepStatus";
import StepReview from "./StepReview";
import { GENRES } from "./constants";

const STEP_LABELS = ["Básicos", "Género", "Estilo", "Portada", "Historia", "Estado y audio"];
const REVIEW_INDEX = STEP_LABELS.length;

const emptyDraft = (artistName) => ({
  title: "",
  artist: artistName || "",
  project_id: "",
  new_project: null,
  genres: [],
  primary_genre: "",
  moods: [],
  instrumentation: [],
  language: "",
  references: "",
  cover_id: "",
  cover_url: "",
  story: "",
  status: "demo",
  is_public: false,
  audio_file_url: "",
  audio_file_name: "",
  duration: 0,
});

function draftFromTrack(track, artistName) {
  return {
    ...emptyDraft(artistName),
    id: track.id,
    title: track.title || "",
    artist: track.display_artist || artistName || "",
    project_id: track.project_id || "",
    genres: track.genres?.length ? track.genres : track.genre ? [track.genre] : [],
    primary_genre: track.genre || track.genres?.[0] || "",
    moods: track.moods || [],
    instrumentation: track.instrumentation || [],
    language: track.language || "",
    references: track.references || "",
    cover_url: track.cover_url || "",
    story: track.story || "",
    status: track.status || "demo",
    is_public: !!track.is_public,
    audio_file_url: track.audio_file_url || "",
    audio_file_name: track.audio_file_name || "",
    duration: track.duration || 0,
  };
}

export default function SongWizard({ open, initial, artistId, artistName, ownerUserId, projects = [], startWithNewProject = false, onClose, onSaved, isReadOnly = false }) {
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState(() => emptyDraft(artistName));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [restored, setRestored] = useState(false);

  const draftKey = useMemo(() => `cabana_song_draft_${artistId || "self"}`, [artistId]);

  useEffect(() => {
    if (!open) return;
    setError("");
    setStep(0);
    if (initial) {
      setDraft(draftFromTrack(initial, artistName));
      setRestored(false);
      return;
    }
    try {
      const raw = localStorage.getItem(draftKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed?.title || parsed?.audio_file_url || parsed?.genres?.length) {
          setDraft({ ...emptyDraft(artistName), ...parsed });
          setRestored(true);
          return;
        }
      }
    } catch {}
    const base = emptyDraft(artistName);
    if (startWithNewProject) base.new_project = { title: "", type: "EP" };
    setDraft(base);
    setRestored(false);
  }, [open, initial, artistName, draftKey, startWithNewProject]);

  // Autoguardado del borrador: el artista puede salir y continuar después.
  useEffect(() => {
    if (!open || initial || !draft) return;
    const hasContent = draft.title || draft.audio_file_url || draft.genres?.length || draft.story;
    if (!hasContent) return;
    try {
      localStorage.setItem(draftKey, JSON.stringify(draft));
    } catch {}
  }, [draft, open, initial, draftKey]);

  if (!open) return null;

  const update = (patch) => setDraft((prev) => ({ ...prev, ...patch }));
  const canNext = step !== 0 || !!draft.title?.trim();

  const save = async () => {
    if (isReadOnly) return;
    setSaving(true);
    setError("");
    try {
      let projectId = draft.project_id || "";
      if (draft.new_project?.title?.trim()) {
        const created = await base44.entities.Project.create({
          artist_id: artistId,
          owner_user_id: ownerUserId || "",
          title: draft.new_project.title.trim(),
          type: draft.new_project.type || "Single",
          status: "Draft",
          cover_url: draft.cover_url || "",
        });
        projectId = created.id;
      }

      const payload = {
        title: draft.title?.trim() || "Sin título",
        artist_id: artistId,
        owner_user_id: ownerUserId || "",
        display_artist: draft.artist || artistName || "",
        project_id: projectId,
        genre: draft.primary_genre || draft.genres?.[0] || "",
        genres: draft.genres || [],
        moods: draft.moods || [],
        instrumentation: draft.instrumentation || [],
        language: draft.language || "",
        references: draft.references || "",
        cover_url: draft.cover_url || "",
        story: draft.story || "",
        status: draft.status || "demo",
        is_public: !!draft.is_public,
        audio_file_url: draft.audio_file_url || "",
        audio_file_name: draft.audio_file_name || "",
        duration: draft.duration || 0,
      };

      if (draft.id) await base44.entities.Track.update(draft.id, payload);
      else await base44.entities.Track.create(payload);

      if (!draft.id) {
        try {
          localStorage.removeItem(draftKey);
        } catch {}
      }
      onSaved?.();
      onClose?.();
    } catch (e) {
      setError("No se pudo guardar la canción. Inténtalo de nuevo.");
    } finally {
      setSaving(false);
    }
  };

  const progress = ((step + 1) / (REVIEW_INDEX + 1)) * 100;

  return (
    <div className="fixed inset-0 z-[70] flex flex-col bg-[#0a0a0b]">
      {/* Cabecera */}
      <div className="flex items-center justify-between px-4 pt-4 pb-3">
        <button onClick={onClose} className="rounded-full bg-white/[0.06] p-2 text-white/60" aria-label="Cerrar">
          <X className="w-4 h-4" />
        </button>
        <p className="text-[12px] font-semibold text-white/50">
          {step === REVIEW_INDEX ? "Revisar" : `Paso ${step + 1} de ${STEP_LABELS.length}`}
        </p>
        <div className="w-8" />
      </div>

      <div className="px-4">
        <div className="h-[3px] w-full overflow-hidden rounded-full bg-white/[0.08]">
          <div className="h-full rounded-full bg-[#ff5833] transition-all" style={{ width: `${progress}%` }} />
        </div>
        <h2 className="mt-4 text-[22px] font-semibold tracking-tight text-white">
          {step === REVIEW_INDEX ? "Todo listo" : STEP_LABELS[step]}
        </h2>
        {restored && step === 0 && (
          <p className="mt-1 text-[11px] text-[#ff8a6a]">Borrador recuperado. Continúa donde lo dejaste.</p>
        )}
      </div>

      {/* Contenido */}
      <div className="flex-1 overflow-y-auto px-4 py-5">
        {step === 0 && <StepBasics draft={draft} update={update} projects={projects} isReadOnly={isReadOnly} />}
        {step === 1 && <StepGenre draft={draft} update={update} />}
        {step === 2 && <StepMood draft={draft} update={update} />}
        {step === 3 && (
          <CoverPicker
            coverId={draft.cover_id}
            coverUrl={draft.cover_url}
            title={draft.title}
            artist={draft.artist}
            onColor={(id, url) => update({ cover_id: id, cover_url: url })}
            onUpload={(url) => update({ cover_url: url, cover_id: "" })}
          />
        )}
        {step === 4 && <StepStory draft={draft} update={update} />}
        {step === 5 && <StepStatus draft={draft} update={update} isReadOnly={isReadOnly} />}
        {step === REVIEW_INDEX && (
          <>
            <StepReview draft={draft} onEditStep={(i) => setStep(i)} />
            {!draft.genres?.length && (
              <p className="mt-3 text-[11px] text-white/30">
                Sugerencia: añade al menos un género de {GENRES.slice(0, 3).join(", ")}…
              </p>
            )}
          </>
        )}
        {error && <p className="mt-3 text-[12px] text-[#ff6b5a]">{error}</p>}
      </div>

      {/* Acciones */}
      <div
        className="flex gap-2 border-t border-white/[0.06] px-4 pt-3"
        style={{ paddingBottom: "calc(12px + env(safe-area-inset-bottom, 0px))" }}
      >
        <button
          onClick={() => (step === 0 ? onClose() : setStep((s) => s - 1))}
          className="flex items-center justify-center gap-1.5 rounded-xl border border-white/[0.08] px-4 py-3 text-[13px] font-medium text-white/55"
        >
          <ArrowLeft className="w-4 h-4" /> Atrás
        </button>
        {step === REVIEW_INDEX ? (
          <button
            onClick={save}
            disabled={saving || isReadOnly}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#ff5833] py-3 text-[13px] font-semibold text-[#0a0a0b] disabled:opacity-50"
          >
            {saving ? "Guardando…" : (
              <>
                <Check className="w-4 h-4" /> {draft.id ? "Guardar cambios" : "Guardar canción"}
              </>
            )}
          </button>
        ) : (
          <button
            onClick={() => setStep((s) => Math.min(REVIEW_INDEX, s + 1))}
            disabled={!canNext}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#f1efe8] py-3 text-[13px] font-semibold text-[#0a0a0b] disabled:opacity-30"
          >
            Siguiente <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}
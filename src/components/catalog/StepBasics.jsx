import React from "react";

const inputClass =
  "w-full rounded-xl bg-white/[0.04] border border-white/[0.08] px-3.5 py-3 text-sm text-white placeholder:text-white/25 outline-none focus:border-[#ff5833]/50";

export default function StepBasics({ draft, update, projects, isReadOnly }) {
  const creatingNew = draft.new_project?.title != null;

  return (
    <div className="space-y-6">
      <div>
        <label className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.16em] text-white/35">
          Título de la canción
        </label>
        <input
          autoFocus
          value={draft.title || ""}
          onChange={(e) => update({ title: e.target.value })}
          placeholder="Sin título"
          disabled={isReadOnly}
          className={inputClass}
        />
      </div>

      <div>
        <label className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.16em] text-white/35">
          Artista
        </label>
        <input
          value={draft.artist || ""}
          onChange={(e) => update({ artist: e.target.value })}
          placeholder="Nombre artístico"
          disabled={isReadOnly}
          className={inputClass}
        />
      </div>

      <div>
        <label className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.16em] text-white/35">
          Proyecto <span className="normal-case tracking-normal text-white/20">(opcional)</span>
        </label>
        <select
          value={creatingNew ? "__new" : draft.project_id || ""}
          onChange={(e) => {
            const value = e.target.value;
            if (value === "__new") update({ project_id: "", new_project: { title: "", type: "Single" } });
            else update({ project_id: value, new_project: null });
          }}
          disabled={isReadOnly}
          className={inputClass}
        >
          <option value="">Canción suelta</option>
          {projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.title} · {p.type}
            </option>
          ))}
          <option value="__new">+ Nuevo proyecto</option>
        </select>

        {creatingNew && (
          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-[1fr_130px]">
            <input
              value={draft.new_project?.title || ""}
              onChange={(e) => update({ new_project: { ...draft.new_project, title: e.target.value } })}
              placeholder="Nombre del proyecto"
              className={inputClass}
            />
            <select
              value={draft.new_project?.type || "Single"}
              onChange={(e) => update({ new_project: { ...draft.new_project, type: e.target.value } })}
              className={inputClass}
            >
              <option value="Single">Single</option>
              <option value="EP">EP</option>
              <option value="Album">Álbum</option>
            </select>
          </div>
        )}
      </div>
    </div>
  );
}
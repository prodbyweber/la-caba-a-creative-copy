import React from "react";

const TYPE_LABEL = { Single: "Single", EP: "EP", Album: "Álbum" };

/** Portada grande de proyecto: título completo, tipo y número de canciones. */
export default function ProjectTile({ project, songCount, onOpen }) {
  return (
    <button onClick={() => onOpen?.(project)} className="group block w-full text-left">
      <div className="aspect-square w-full overflow-hidden rounded-2xl bg-white/[0.05]">
        {project.cover_url ? (
          <img
            src={project.cover_url}
            alt={project.title}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            loading="lazy"
          />
        ) : (
          <div className="h-full w-full" style={{ background: "linear-gradient(150deg,#241a16,#0a0a0b)" }} />
        )}
      </div>
      <p className="mt-2.5 text-[13px] font-semibold leading-snug text-white">{project.title || "Sin título"}</p>
      <p className="mt-0.5 text-[11px] text-white/35">
        {TYPE_LABEL[project.type] || project.type || "Proyecto"} · {songCount} {songCount === 1 ? "canción" : "canciones"}
      </p>
    </button>
  );
}
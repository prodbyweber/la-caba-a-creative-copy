import React from "react";
import { Link } from "react-router-dom";
import { Search, X, User } from "lucide-react";

/** Cabecera de Explorar: solo el buscador (y el acceso al perfil). */
export default function ExploreSearchBar({ value, onChange, currentUser, onProfileOpen }) {
  const account = currentUser ? (
    <button
      onClick={onProfileOpen}
      className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border border-white/10 bg-white/5 transition-colors hover:border-white/30"
      title={currentUser.full_name || "Mi perfil"}
      aria-label="Mi perfil"
    >
      {currentUser.avatar_url ? (
        <img src={currentUser.avatar_url} alt="" className="h-full w-full object-cover" />
      ) : (
        <User className="h-4 w-4 text-white/50" strokeWidth={1.6} />
      )}
    </button>
  ) : (
    <Link
      to="/login"
      className="px-2 py-2 text-xs font-semibold text-white/60 transition-colors hover:text-white"
    >
      Login
    </Link>
  );

  return (
    <div
      className="sticky top-0 z-40"
      style={{
        background: "rgba(18,18,18,0.95)",
        backdropFilter: "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
        borderBottom: "1px solid rgba(255,255,255,0.05)",
      }}
    >
      {/* Escritorio: navegación mínima */}
      <div className="hidden items-center justify-between px-4 py-3 md:flex sm:px-10">
        <nav className="flex items-center gap-1">
          <Link
            to="/Landing"
            className="rounded-full px-3 py-2 text-xs font-semibold text-white/55 transition-colors hover:bg-white/5 hover:text-white"
          >
            Inicio
          </Link>
          <span className="rounded-full border border-white/15 bg-white/10 px-3 py-2 text-xs font-bold text-white">
            Explorar
          </span>
          <Link
            to="/beats"
            className="rounded-full px-3 py-2 text-xs font-semibold text-white/55 transition-colors hover:bg-white/5 hover:text-white"
          >
            Beats
          </Link>
        </nav>
        {account}
      </div>

      {/* Buscador */}
      <div className="mx-auto max-w-3xl px-4 pb-3 pt-3 sm:px-10 md:pt-0">
        <div className="flex items-center gap-2">
          <div
            className="flex flex-1 items-center gap-2 rounded-full px-4 py-3"
            style={{ background: "#1c1c1c", border: "1px solid #262626" }}
          >
            <Search className="h-4 w-4 flex-shrink-0 text-white/30" />
            <input
              type="text"
              value={value}
              onChange={(e) => onChange(e.target.value)}
              placeholder="Buscar canciones, beats, artistas…"
              className="min-w-0 flex-1 bg-transparent text-sm text-white outline-none placeholder:text-white/30"
            />
            {value && (
              <button
                onClick={() => onChange("")}
                className="flex-shrink-0 text-white/30 transition-colors hover:text-white"
                aria-label="Borrar búsqueda"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          <div className="flex-shrink-0 md:hidden">{account}</div>
        </div>
      </div>
    </div>
  );
}
import React from "react";
import { Link } from "react-router-dom";
import { Search, User } from "lucide-react";
import { createPageUrl } from "@/utils";
import { useSession } from "@/lib/sessionHome";

/** Barra superior de Explorar: sin logo y sin acceso al catálogo. */
export default function ExploreNav({ currentUser, onSearchOpen, onProfileOpen, onParaTiOpen }) {
  const { home } = useSession();
  const catalogPage = currentUser ? "ArtistDashboard" : "GuestCatalogPreview";

  const links = [
    { label: "Inicio", to: home },
    { label: "Explorar", to: "/Explorar", current: true },
    { label: "Beats", to: "/beats" },
  ];

  return (
    <>
      <nav
        className="sticky top-0 z-40"
        style={{
          background: "rgba(18,18,18,0.95)",
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
          borderBottom: "1px solid rgba(255,255,255,0.05)",
        }}
      >
        <div className="flex items-center justify-between px-4 py-3 sm:px-10">
          <nav className="flex items-center gap-1">
            {links.map((l) =>
              l.current ? (
                <span
                  key={l.label}
                  className="rounded-full border border-white/15 bg-white/10 px-3 py-2 text-xs font-bold text-white"
                >
                  {l.label}
                </span>
              ) : (
                <Link
                  key={l.label}
                  to={l.to}
                  className="rounded-full px-3 py-2 text-xs font-semibold text-white/55 transition-colors hover:bg-white/5 hover:text-white"
                >
                  {l.label}
                </Link>
              )
            )}
          </nav>

          <div className="flex items-center gap-1 sm:gap-2">
            <button
              onClick={onParaTiOpen}
              className="flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-semibold tracking-wide text-white/60 transition-colors hover:bg-white/10 hover:text-white"
              title="Para Ti"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 21.593c-5.63-5.539-11-10.297-11-14.402 0-3.791 3.068-5.191 5.281-5.191 1.312 0 4.151.501 5.719 4.457 1.59-3.968 4.464-4.447 5.726-4.447 2.54 0 5.274 1.621 5.274 5.181 0 4.069-5.136 8.625-11 14.402z" />
              </svg>
              <span className="hidden sm:inline">Para Ti</span>
            </button>

            <button
              onClick={onSearchOpen}
              className="rounded-lg p-2 text-white/60 transition-colors hover:bg-white/10 hover:text-white"
              aria-label="Buscar"
            >
              <Search className="h-4 w-4" />
            </button>

            {currentUser ? (
              <button
                onClick={onProfileOpen}
                className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full border border-white/10 bg-white/5 transition-colors hover:border-white/30"
                title={currentUser.full_name || "Mi perfil"}
              >
                {currentUser.avatar_url ? (
                  <img src={currentUser.avatar_url} alt="" className="h-full w-full object-cover" />
                ) : (
                  <User className="h-4 w-4 text-white/50" strokeWidth={1.5} />
                )}
              </button>
            ) : (
              <Link
                to="/login"
                className="px-2 py-2 text-xs font-semibold text-white/60 transition-colors hover:text-white sm:px-3"
              >
                Login
              </Link>
            )}
          </div>
        </div>
      </nav>

      {/* Navegación inferior móvil: solo catálogo y explorar */}
      <nav
        className="fixed bottom-0 left-0 right-0 z-50 md:hidden"
        style={{
          background: "#0a0a0b",
          borderTop: "1px solid rgba(255,255,255,0.06)",
          backdropFilter: "blur(20px)",
          paddingBottom: "calc(env(safe-area-inset-bottom, 0px) + 12px)",
        }}
      >
        <div className="flex items-center justify-around px-2 pt-2 pb-3">
          <Link to={createPageUrl(catalogPage)} className="flex flex-1 flex-col items-center gap-1 py-1">
            <svg className="h-6 w-6 text-white/35" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.7}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 19.5A2.5 2.5 0 016.5 17H20M4 19.5V6.5A2.5 2.5 0 016.5 4H20v13" />
            </svg>
            <span className="text-[10px] font-medium text-white/35">Mi catálogo</span>
          </Link>
          <div className="flex flex-1 flex-col items-center gap-1 py-1">
            <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.7}>
              <circle cx="12" cy="12" r="9" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.5 8.5l-2 5-5 2 2-5 5-2z" />
            </svg>
            <span className="text-[10px] font-medium text-white">Explorar</span>
          </div>
        </div>
      </nav>
    </>
  );
}
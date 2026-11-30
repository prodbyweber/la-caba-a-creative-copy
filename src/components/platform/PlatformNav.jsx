import React from "react";
import { Link, useLocation } from "react-router-dom";
import { BookOpen, Compass } from "lucide-react";
import SessionLogo from "@/components/common/SessionLogo";

const ORANGE = "#ff5833";

/**
 * Navegación de la plataforma: solo dos entradas.
 * Móvil: barra inferior fija. Escritorio: raíl lateral mínimo con el isotipo.
 */
export default function PlatformNav({ artistId }) {
  const location = useLocation();
  const catalogHref = artistId ? `/ArtistDashboard?artistId=${artistId}` : "/ArtistDashboard";

  const items = [
    { icon: BookOpen, label: "Mi catálogo", href: catalogHref, match: "ArtistDashboard" },
    { icon: Compass, label: "Explorar", href: "/Explorar", match: "Explorar" },
  ];

  const isActive = (item) => location.pathname.includes(item.match);

  return (
    <>
      {/* ── Escritorio: raíl lateral ── */}
      <aside className="hidden md:flex fixed left-0 top-0 bottom-0 z-40 w-[76px] flex-col items-center py-5 border-r border-white/[0.06] bg-[#0a0a0b]">
        <SessionLogo className="mb-8" imgClassName="h-8 w-auto" />
        <nav className="flex flex-col items-center gap-2">
          {items.map((item) => {
            const Icon = item.icon;
            const active = isActive(item);
            return (
              <Link
                key={item.label}
                to={item.href}
                title={item.label}
                aria-label={item.label}
                className="flex flex-col items-center justify-center gap-1 w-14 py-2.5 rounded-xl transition-colors"
                style={{
                  color: active ? ORANGE : "rgba(255,255,255,0.4)",
                  background: active ? "rgba(255,88,51,0.08)" : "transparent",
                }}
              >
                <Icon className="w-5 h-5" strokeWidth={active ? 2.2 : 1.7} />
                <span className="text-[9px] font-medium leading-none">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* ── Móvil: barra inferior fija ── */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-[#0a0a0b]/95 backdrop-blur-xl border-t border-white/[0.06]"
        style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
      >
        <div className="flex items-stretch">
          {items.map((item) => {
            const Icon = item.icon;
            const active = isActive(item);
            return (
              <Link key={item.label} to={item.href} className="flex-1">
                <div className="flex flex-col items-center gap-1 pt-2.5 pb-2">
                  <Icon
                    className="w-[22px] h-[22px]"
                    strokeWidth={active ? 2.2 : 1.7}
                    style={{ color: active ? ORANGE : "rgba(255,255,255,0.35)" }}
                  />
                  <span
                    className="text-[10px] font-medium leading-none"
                    style={{ color: active ? ORANGE : "rgba(255,255,255,0.35)" }}
                  >
                    {item.label}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
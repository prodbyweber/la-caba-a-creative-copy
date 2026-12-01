import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Link, useLocation } from "react-router-dom";
import { Home, Music2, Compass, Library, LayoutDashboard } from "lucide-react";
import { base44 } from "@/api/base44Client";

const ACCENT = "#ff5833";
const IDLE = "rgba(255,255,255,0.35)";

/**
 * Barra inferior única de la plataforma.
 * Home · Beats · Explore · Library · Admin (solo administradores).
 * Todas las pestañas comparten tamaño de icono, espaciado e indicador activo.
 */
export default function MobileBottomNav({ artistId, isAdmin }) {
  const location = useLocation();
  const [session, setSession] = useState({ logged: false, admin: false });

  useEffect(() => {
    let alive = true;
    base44.auth
      .isAuthenticated()
      .then(async (auth) => {
        if (!alive) return;
        if (!auth) {
          setSession({ logged: false, admin: false });
          return;
        }
        const me = await base44.auth.me().catch(() => null);
        if (alive) setSession({ logged: true, admin: me?.role === "admin" });
      })
      .catch(() => {
        if (alive) setSession({ logged: false, admin: false });
      });
    return () => {
      alive = false;
    };
  }, []);

  const admin = typeof isAdmin === "boolean" ? isAdmin : session.admin;
  const libraryHref = !session.logged
    ? "/GuestCatalogPreview"
    : artistId
      ? `/ArtistDashboard?artistId=${artistId}`
      : "/ArtistDashboard";

  const items = [
    { icon: Home, label: "Home", href: "/Landing", match: ["/Landing", "/"] },
    { icon: Music2, label: "Beats", href: "/beats", match: ["/beats"] },
    { icon: Compass, label: "Explore", href: "/Explorar", match: ["/Explorar"] },
    {
      icon: Library,
      label: "Library",
      href: libraryHref,
      match: ["/ArtistDashboard", "/GuestCatalogPreview", "/album"],
    },
    ...(admin
      ? [
          {
            icon: LayoutDashboard,
            label: "Admin",
            href: "/AdminDashboard",
            match: ["/AdminDashboard"],
          },
        ]
      : []),
  ];

  const isActive = (item) =>
    item.match.some((m) =>
      m === "/" ? location.pathname === "/" : location.pathname.startsWith(m)
    );

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 md:hidden"
      style={{
        background: "rgba(10,10,11,0.96)",
        borderTop: "1px solid rgba(255,255,255,0.06)",
        backdropFilter: "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
        paddingBottom: "env(safe-area-inset-bottom, 0px)",
      }}
    >
      <div className="flex items-stretch px-1">
        {items.map((item) => {
          const active = isActive(item);
          const Icon = item.icon;
          return (
            <Link
              key={item.label}
              to={item.href}
              className="relative flex flex-1 flex-col items-center gap-1 pb-2 pt-2.5"
              aria-current={active ? "page" : undefined}
            >
              {active && (
                <motion.span
                  layoutId="bottomNavIndicator"
                  className="absolute top-0 h-[2px] w-6 rounded-full"
                  style={{ background: ACCENT }}
                />
              )}
              <Icon
                className="h-[22px] w-[22px]"
                strokeWidth={active ? 2.2 : 1.7}
                style={{ color: active ? ACCENT : IDLE }}
              />
              <span
                className="text-[10px] font-medium leading-none"
                style={{ color: active ? ACCENT : IDLE }}
              >
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";

/**
 * Destino del isotipo y del acceso directo según la sesión activa.
 * - Admin  → panel de administración
 * - Usuario → su catálogo (Explorar es la entrada de la plataforma)
 * - Visita → landing pública
 */
export function homeForUser(user) {
  if (!user) return "/";
  return user.role === "admin" ? "/AdminDashboard" : "/Explorar";
}

export async function resolveSession() {
  try {
    const authed = await base44.auth.isAuthenticated();
    if (!authed) return { authed: false, user: null, home: "/" };
    const user = await base44.auth.me();
    return { authed: true, user, home: homeForUser(user) };
  } catch {
    return { authed: false, user: null, home: "/" };
  }
}

/** Sesión reactiva: { loading, authed, user, home } */
export function useSession() {
  const [state, setState] = useState({ loading: true, authed: false, user: null, home: "/" });

  useEffect(() => {
    let alive = true;
    resolveSession().then((s) => {
      if (alive) setState({ loading: false, ...s });
    });
    return () => {
      alive = false;
    };
  }, []);

  return state;
}
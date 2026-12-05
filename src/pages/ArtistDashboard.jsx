import React, { useState, useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { motion, AnimatePresence } from "framer-motion";
import PlatformNav from "@/components/platform/PlatformNav";
import { ensureUserSetupComplete } from "@/lib/ensureUserProvisioned";
import ArtistProfileDrawer from "@/components/dashboard/ArtistProfileDrawer";
import BrandCampaignsSection from "@/components/dashboard/BrandCampaignsSection";
import CatalogScreen from "@/components/catalog/CatalogScreen";
import ArtistBeatsSection from "@/components/dashboard/ArtistBeatsSection";
import CinematicOnboarding from "@/components/onboarding/CinematicOnboarding";
import { DEFAULT_SECTION_ORDER } from "@/components/dashboard/CatalogSectionOrder";

export default function ArtistDashboard() {
  const [showProfileDrawer, setShowProfileDrawer] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [viewMode, setViewMode] = useState(null);
  const [showOrderMenu, setShowOrderMenu] = useState(false);
  const [settingUpArtist, setSettingUpArtist] = useState(false);
  const [autoProvisionDone, setAutoProvisionDone] = useState(false);
  const [autoProvisionExternalDone, setAutoProvisionExternalDone] = useState(false);
  const [provisioning, setProvisioning] = useState(false);
  const queryClient = useQueryClient();

  const urlParams = new URLSearchParams(window.location.search);
  const artistIdParam = urlParams.get("artistId") || urlParams.get("id");
  const userIdParam = urlParams.get("userId");
  const hasExternalParam = !!artistIdParam || !!userIdParam;
  // Manager: ve el dashboard del artista asignado en modo solo-lectura (escuchar y ver).
  const isManager = urlParams.get("manager") === "1";
  const isReadOnly = isManager;

  const [authChecked, setAuthChecked] = useState(false);
  const [onboardingDone, setOnboardingDone] = useState(false);

  useEffect(() => {
    base44.auth.me()
      .then(u => setCurrentUser(u))
      .catch(() => {})
      .finally(() => setAuthChecked(true));
  }, []);

  // Ruta privada: sin sesión no se puede abrir un catálogo.
  useEffect(() => {
    if (authChecked && !currentUser) window.location.replace("/login");
  }, [authChecked, currentUser]);



  // When viewing by userId (admin viewing a user catalog without artistId)
  const { data: artistByUserId } = useQuery({
    queryKey: ["artist-by-user", userIdParam],
    queryFn: async () => {
      const artists = await base44.entities.Artist.filter({ user_id: userIdParam });
      return artists[0] || null;
    },
    enabled: !!userIdParam,
  });

  const { data: selfArtist } = useQuery({
    queryKey: ["self-artist", currentUser?.id],
    queryFn: async () => {
      if (!currentUser?.id) return null;
      const artists = await base44.entities.Artist.filter({ user_id: currentUser.id });
      return artists[0] || null;
    },
    enabled: !!currentUser?.id && !hasExternalParam,
  });

  const artistId = artistIdParam || artistByUserId?.id || (!hasExternalParam ? selfArtist?.id : undefined);
  const isAdmin = currentUser?.role === 'admin';

  // Auto-healing: cuando selfArtist === null (query completó, no encontró nada) provisionarlo
  useEffect(() => {
    if (!currentUser || hasExternalParam || autoProvisionDone) return;
    if (selfArtist !== null) return; // undefined = loading, null = no encontrado
    setAutoProvisionDone(true);
    setProvisioning(true);
    ensureUserSetupComplete(currentUser, {
      onArtistCreated: () => {
        queryClient.invalidateQueries({ queryKey: ['self-artist', currentUser.id] });
        queryClient.invalidateQueries({ queryKey: ['userProfile', currentUser.id] });
      }
    }).finally(() => setProvisioning(false));
  }, [currentUser, selfArtist, hasExternalParam, autoProvisionDone]);

  const handleSetupArtist = async () => {
    if (!userProfile && !userIdParam) return;
    setSettingUpArtist(true);
    const name = userProfile?.artist_name || userProfile?.display_name || userProfile?.full_name || 'Artista';
    await base44.entities.Artist.create({
      stageName: name,
      user_id: userIdParam || userProfile?.user_id,
      email: userProfile?.user_email || '',
      status: 'Active',
      avatar_url: userProfile?.avatar_url || userProfile?.profile_photo_url || '',
    });
    queryClient.invalidateQueries({ queryKey: ['artist-by-user', userIdParam] });
    queryClient.invalidateQueries({ queryKey: ['self-artist', currentUser?.id] });
    setSettingUpArtist(false);
  };

  const { data: artist, isLoading } = useQuery({
    queryKey: ["artist", artistId],
    queryFn: async () => {
      if (!artistId) return null;
      const results = await base44.entities.Artist.filter({ id: artistId });
      return results[0] || null;
    },
    enabled: !!artistId,
  });

  const profileUserId = userIdParam || artist?.user_id || currentUser?.id;

  const { data: userProfile } = useQuery({
    queryKey: ["userProfile", profileUserId],
    queryFn: async () => {
      if (!profileUserId) return null;
      const profiles = await base44.entities.UserProfile.filter({ user_id: profileUserId });
      return profiles[0] || null;
    },
    enabled: !!profileUserId,
  });

  // Auto-provisioning de Artist para vista externa (admin abriendo el catálogo de otro usuario).
  // Garantiza que el artista tenga entidad Artist → los soundtracks se vinculen a su catálogo
  // y las notificaciones se envíen al email del dueño (Track → Artist.user_id → User.email),
  // nunca al admin creador. Restaura la visualización y creación para cuentas sin Artist.
  useEffect(() => {
    if (!currentUser || !hasExternalParam || !userIdParam) return;
    if (currentUser.role !== 'admin') return;
    if (artistByUserId !== null) return; // undefined = cargando, null = no existe aún
    if (autoProvisionExternalDone) return;
    if (!userProfile) return;
    setAutoProvisionExternalDone(true);
    setProvisioning(true);
    (async () => {
      try {
        const name = userProfile?.artist_name || userProfile?.display_name || userProfile?.full_name || 'Artista';
        await base44.entities.Artist.create({
          stageName: name,
          user_id: userIdParam,
          email: userProfile?.user_email || '',
          status: 'Active',
          avatar_url: userProfile?.avatar_url || userProfile?.profile_photo_url || '',
        });
        queryClient.invalidateQueries({ queryKey: ['artist-by-user', userIdParam] });
      } catch (e) {
        console.error('[ArtistDashboard] External artist provision failed', e?.message);
      } finally {
        setProvisioning(false);
      }
    })();
  }, [currentUser, hasExternalParam, userIdParam, artistByUserId, userProfile, autoProvisionExternalDone]);

  // Email del dueño del catálogo (después de resolver userProfile)
  const catalogOwnerEmail = userIdParam
    ? (userProfile?.user_email || userProfile?.created_by)
    : currentUser?.email;

  const accountType = viewMode || userProfile?.account_type || "artist";
  React.useEffect(() => {
    if (userProfile?.account_type && !viewMode) setViewMode(userProfile.account_type);
  }, [userProfile?.account_type]);

  // Sincronizar el correo vinculado a la cuenta en el perfil (fuente de verdad = cuenta).
  React.useEffect(() => {
    if (hasExternalParam || isManager) return;
    if (!currentUser?.email || !userProfile?.id) return;
    if (userProfile.user_email === currentUser.email) return;
    base44.entities.UserProfile.update(userProfile.id, { user_email: currentUser.email })
      .then(() => queryClient.invalidateQueries({ queryKey: ["userProfile", profileUserId] }))
      .catch(() => {});
  }, [currentUser?.email, userProfile?.id, userProfile?.user_email, hasExternalParam, isManager]);

  const showAudioSection = accountType === "artist";
  const showProjectsSection = true;
  const showCampaignsSection = accountType === "brand";

  const [windowWidth, setWindowWidth] = React.useState(
    typeof window !== "undefined" ? window.innerWidth : 1024
  );
  React.useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);
  const isMobileView = windowWidth < 768;

  const storageKey = `catalog_order_${currentUser?.id || "default"}`;
  const savedOrder = userProfile?.catalog_section_order;
  const [sectionOrder, setSectionOrder] = useState(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      return saved ? JSON.parse(saved) : DEFAULT_SECTION_ORDER;
    } catch {
      return DEFAULT_SECTION_ORDER;
    }
  });

  // Sobrescribir el estado cuando llega el orden persistido en el perfil (fuente única).
  useEffect(() => {
    if (Array.isArray(savedOrder) && savedOrder.length > 0) {
      setSectionOrder(savedOrder);
    }
  }, [JSON.stringify(savedOrder)]);

  const handleOrderChange = async (newOrder) => {
    setSectionOrder(newOrder);
    try { localStorage.setItem(storageKey, JSON.stringify(newOrder)); } catch {}
    // Persistir en la base de datos (UserProfile) para sobrevivir logout / cambio de dispositivo.
    if (userProfile?.id) {
      try {
        await base44.entities.UserProfile.update(userProfile.id, { catalog_section_order: newOrder });
        queryClient.invalidateQueries({ queryKey: ["userProfile", profileUserId] });
      } catch { /* error silencioso: ya quedó en localStorage como respaldo */ }
    }
  };

  // Solo mostrar loading si realmente estamos resolviendo (currentUser ya cargó pero selfArtist aún no)
  // O si estamos en medio del proceso de provisioning de cuenta
  const resolving =
    (!!currentUser && !hasExternalParam && selfArtist === undefined) ||
    (!!userIdParam && artistByUserId === undefined);
  if (isLoading || resolving || provisioning) {
    return (
      <div className="min-h-screen bg-[#0a0a0b] text-white">
        <PlatformNav />
        <main className="pt-16 p-6">
          <div className="max-w-7xl mx-auto animate-pulse space-y-4">
            <div className="h-8 bg-white/5 rounded w-1/3" />
            <div className="h-64 bg-white/5 rounded" />
          </div>
        </main>
      </div>
    );
  }

  if (!artist && artistIdParam) {
    return (
      <div className="min-h-screen bg-[#0a0a0b] text-white">
        <PlatformNav />
        <main className="pt-16 p-6">
          <div className="max-w-7xl mx-auto text-center py-20">
            <p className="text-gray-500">Artista no encontrado</p>
          </div>
        </main>
      </div>
    );
  }


  // Onboarding obligatorio la primera vez (nunca para vistas externas ni managers).
  const onboardingPending =
    !onboardingDone &&
    !hasExternalParam &&
    !isManager &&
    !!currentUser &&
    currentUser.role !== "admin" &&
    userProfile !== undefined &&
    (!userProfile || userProfile.onboarding_completed === false);

  if (onboardingPending) {
    return (
      <CinematicOnboarding
        user={currentUser}
        profile={userProfile || null}
        onDone={() => {
          setOnboardingDone(true);
          queryClient.invalidateQueries({ queryKey: ["userProfile", profileUserId] });
          queryClient.invalidateQueries({ queryKey: ["self-artist", currentUser?.id] });
        }}
      />
    );
  }

  const effectiveArtist = artist || null;
  const displayName =
    effectiveArtist?.stageName ||
    userProfile?.artist_name ||
    userProfile?.display_name ||
    userProfile?.full_name ||
    currentUser?.full_name ||
    "Mi catálogo";

  const effectiveOrder = sectionOrder;

  return (
    <div className="min-h-screen bg-[#0a0a0b] text-white">
      <PlatformNav artistId={effectiveArtist?.id || artistId} />

      <main className="px-4 pb-10 pt-6 md:pl-[108px] md:pr-8 md:pt-9">
        <div className="mx-auto w-full max-w-5xl">
          <CatalogScreen
            artistId={effectiveArtist?.id || artistId}
            artistName={displayName}
            ownerEmail={catalogOwnerEmail}
            ownerUserId={profileUserId}
            isReadOnly={isReadOnly}
            onOpenProfile={isManager ? null : () => setShowProfileDrawer(true)}
            avatarUrl={
              effectiveArtist?.avatar_url ||
              userProfile?.profile_photo_url ||
              userProfile?.avatar_url ||
              ""
            }
          />

          {showCampaignsSection && (
            <div className="mt-10">
              <SectionLabel label="Campañas" />
              <BrandCampaignsSection userProfileId={userProfile?.id} />
            </div>
          )}

          {/* Solo los beats de este artista: privados, asignados y guardados */}
          <div className="mt-12 border-t border-white/[0.06] pt-6">
            <SectionLabel label="Beats" />
            <p className="mb-4 text-xs text-white/30">
              {isAdmin
                ? "Sube un beat privado o asigna beats del catálogo a este artista."
                : "Tus beats privados y los recomendados para ti."}
            </p>
            <ArtistBeatsSection
              artistId={effectiveArtist?.id || artistId}
              isAdmin={isAdmin}
              isReadOnly={isReadOnly}
              artist={effectiveArtist}
              assignedById={currentUser?.id}
              artistUserId={effectiveArtist?.user_id || profileUserId}
              userProfile={userProfile}
              profileUserId={profileUserId}
            />
          </div>
        </div>
      </main>

      {(effectiveArtist || userProfile || profileUserId) && !isManager && (
        <ArtistProfileDrawer
          artist={effectiveArtist}
          userProfile={userProfile}
          targetUserId={profileUserId}
          isOpen={showProfileDrawer}
          onClose={() => setShowProfileDrawer(false)}
        />
      )}
    </div>
  );
}

function SectionLabel({ label }) {
  return (
    <p
      className="text-base font-bold mb-1 text-white"
      style={{
        fontFamily: "'Helvetica Neue', sans-serif",
        letterSpacing: "0.02em",
      }}
    >
      {label}
    </p>
  );
}
import React, { useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, ArrowLeft, Check, Camera, Move, Search, Disc3, Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { COUNTRIES } from "@/lib/countries";

const ACCENT = "#ff5833";
const TOTAL = 6;
const resumeKey = (userId) => `onboarding_step_${userId}`;

const TITLES = {
  1: ["Bienvenido a Cabaña", "Tu catálogo empieza aquí."],
  2: ["¿Cómo te llamas?", "Así aparecerás en tu perfil."],
  3: ["¿Dónde estás?", "Conectamos artistas de todo el mundo."],
  4: ["Tu cara en la casa", "Sube una foto y encuádrala."],
  5: ["Tu identidad", "El nombre con el que suena tu música."],
  6: ["Todo listo", "Tu estudio ya está abierto."],
};

function PhotoCropper({ url, position, onPosition, onPick, uploading }) {
  const boxRef = useRef(null);
  const drag = useRef(false);
  const last = useRef({ x: 0, y: 0 });
  const [pos, setPos] = useState(position || { x: 50, y: 50 });
  const clamp = (v) => Math.max(0, Math.min(100, v));

  const start = (x, y) => {
    drag.current = true;
    last.current = { x, y };
  };
  const move = (x, y) => {
    if (!drag.current || !boxRef.current) return;
    const rect = boxRef.current.getBoundingClientRect();
    const dx = ((x - last.current.x) / rect.width) * -100;
    const dy = ((y - last.current.y) / rect.height) * -100;
    last.current = { x, y };
    setPos((p) => {
      const next = { x: clamp(p.x + dx), y: clamp(p.y + dy) };
      onPosition?.(next);
      return next;
    });
  };
  const stop = () => {
    drag.current = false;
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <div
        ref={boxRef}
        className="relative h-44 w-44 cursor-grab overflow-hidden rounded-full border border-white/15 bg-white/[0.04] select-none active:cursor-grabbing"
        style={{ boxShadow: "0 30px 80px rgba(0,0,0,0.7)" }}
        onMouseDown={(e) => start(e.clientX, e.clientY)}
        onMouseMove={(e) => move(e.clientX, e.clientY)}
        onMouseUp={stop}
        onMouseLeave={stop}
        onTouchStart={(e) => start(e.touches[0].clientX, e.touches[0].clientY)}
        onTouchMove={(e) => {
          e.preventDefault();
          move(e.touches[0].clientX, e.touches[0].clientY);
        }}
        onTouchEnd={stop}
      >
        {url ? (
          <img
            src={url}
            alt=""
            draggable={false}
            className="pointer-events-none h-full w-full object-cover"
            style={{ objectPosition: `${pos.x}% ${pos.y}%` }}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <Camera className="h-7 w-7 text-white/20" />
          </div>
        )}
        {uploading && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/60">
            <Loader2 className="h-5 w-5 animate-spin text-white/80" />
          </div>
        )}
      </div>

      {url && (
        <p className="flex items-center gap-1.5 text-[10px] text-white/25">
          <Move className="h-3 w-3" /> Arrastra para encuadrar
        </p>
      )}

      <label className="cursor-pointer rounded-full border border-white/15 px-4 py-2 text-[11px] font-semibold text-white/70 transition-colors hover:border-white/35 hover:text-white">
        {url ? "Cambiar foto" : "Subir foto"}
        <input
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) onPick?.(file);
            e.target.value = "";
          }}
        />
      </label>
    </div>
  );
}

export default function CinematicOnboarding({ user, profile, onDone }) {
  const stored = (() => {
    try {
      return Number(localStorage.getItem(resumeKey(user?.id))) || 0;
    } catch {
      return 0;
    }
  })();
  const initial = profile?.onboarding_step || stored || 1;

  const [step, setStep] = useState(Math.min(Math.max(initial, 1), TOTAL));
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [profileId, setProfileId] = useState(profile?.id || null);
  const [photoPos, setPhotoPos] = useState({ x: 50, y: 50 });
  const [countryQuery, setCountryQuery] = useState("");

  const [form, setForm] = useState({
    first_name: profile?.first_name || "",
    last_name: profile?.last_name || "",
    country_of_residence: profile?.country_of_residence || "",
    profile_photo_url: profile?.profile_photo_url || "",
    artist_name: profile?.artist_name || "",
    bio: profile?.bio || "",
  });

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));
  const email = user?.email || "";

  const persist = async (patch, nextStep) => {
    const data = { ...patch, user_email: email, user_id: user?.id };
    if (profileId) {
      await base44.entities.UserProfile.update(profileId, data);
    } else {
      const created = await base44.entities.UserProfile.create(data);
      if (created?.id) setProfileId(created.id);
    }
    try {
      localStorage.setItem(resumeKey(user?.id), String(nextStep));
    } catch {
      /* sin almacenamiento local: el paso queda en el perfil */
    }
  };

  const uploadPhoto = async (file) => {
    setError("");
    if (!file.type?.startsWith("image/")) {
      setError("Sube una imagen (JPG o PNG).");
      return;
    }
    setUploading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadPublicFile({ file });
      set("profile_photo_url", file_url);
    } catch {
      setError("No se pudo subir la foto. Inténtalo de nuevo.");
    } finally {
      setUploading(false);
    }
  };

  const validate = () => {
    setError("");
    if (step === 2 && (!form.first_name.trim() || !form.last_name.trim())) {
      setError("Escribe tu nombre y tus apellidos.");
      return false;
    }
    if (step === 3 && !form.country_of_residence) {
      setError("Elige tu país.");
      return false;
    }
    if (step === 4 && !form.profile_photo_url) {
      setError("Sube una foto para continuar.");
      return false;
    }
    if (step === 5 && !form.artist_name.trim()) {
      setError("Escribe tu nombre artístico.");
      return false;
    }
    return true;
  };

  const patchForStep = () => {
    if (step === 2) {
      return {
        first_name: form.first_name.trim(),
        last_name: form.last_name.trim(),
        full_name: `${form.first_name} ${form.last_name}`.trim(),
      };
    }
    if (step === 3) return { country_of_residence: form.country_of_residence };
    if (step === 4) {
      return {
        profile_photo_url: form.profile_photo_url,
        avatar_url: form.profile_photo_url,
        photo_position: `${photoPos.x}% ${photoPos.y}%`,
      };
    }
    if (step === 5) {
      return {
        artist_name: form.artist_name.trim(),
        display_name: form.artist_name.trim(),
        bio: form.bio,
      };
    }
    return {};
  };

  const next = async () => {
    if (!validate()) return;
    setSaving(true);
    try {
      const target = Math.min(step + 1, TOTAL);
      await persist(patchForStep(), target);
      setStep(target);
    } catch {
      setError("No pudimos guardar tus datos. Inténtalo de nuevo.");
    } finally {
      setSaving(false);
    }
  };

  const back = () => {
    setError("");
    setStep((s) => Math.max(1, s - 1));
  };

  const finish = async () => {
    setSaving(true);
    setError("");
    try {
      const fullName = `${form.first_name} ${form.last_name}`.trim();
      await persist(
        {
          ...patchForStep(),
          first_name: form.first_name.trim(),
          last_name: form.last_name.trim(),
          full_name: fullName,
          country_of_residence: form.country_of_residence,
          profile_photo_url: form.profile_photo_url,
          avatar_url: form.profile_photo_url,
          photo_position: `${photoPos.x}% ${photoPos.y}%`,
          artist_name: form.artist_name.trim(),
          display_name: form.artist_name.trim() || fullName,
          bio: form.bio,
          onboarding_completed: true,
        },
        TOTAL
      );
      try {
        await base44.auth.updateMe({ full_name: fullName });
      } catch {
        /* el nombre ya vive en el perfil */
      }
      try {
        await base44.functions.invoke("createArtistProfileForNewUser", {});
      } catch {
        /* el dashboard lo provisiona al entrar */
      }
      onDone?.();
    } catch {
      setError("No pudimos terminar tu perfil. Inténtalo de nuevo.");
    } finally {
      setSaving(false);
    }
  };

  const countries = useMemo(() => {
    const q = countryQuery.trim().toLowerCase();
    const list = q ? COUNTRIES.filter((c) => c.name.toLowerCase().includes(q)) : COUNTRIES;
    return list.slice(0, 60);
  }, [countryQuery]);

  const [title, subtitle] = TITLES[step];

  return (
    <div className="fixed inset-0 z-[600] overflow-y-auto bg-[#080808] text-white">
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.05]"
        style={{
          backgroundImage:
            "radial-gradient(circle at 20% 0%, #ff5833 0%, transparent 45%), radial-gradient(circle at 85% 100%, #ff5833 0%, transparent 40%)",
        }}
      />

      <div className="relative mx-auto flex min-h-full w-full max-w-lg flex-col px-5 pb-10 pt-8">
        {/* Progreso */}
        <div className="flex items-center gap-1.5">
          {Array.from({ length: TOTAL }).map((_, i) => (
            <span
              key={i}
              className="h-[3px] flex-1 rounded-full transition-all duration-500"
              style={{ background: i < step ? ACCENT : "rgba(255,255,255,0.1)" }}
            />
          ))}
        </div>
        <p className="mt-3 text-[10px] font-bold uppercase tracking-[0.3em] text-white/25">
          Paso {step} de {TOTAL}
        </p>

        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 28 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -28 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="mt-8 flex-1"
          >
            <h1
              className="text-[34px] font-black leading-[1.02] tracking-tight sm:text-[40px]"
              style={{ letterSpacing: "-0.03em" }}
            >
              {title}
            </h1>
            <p className="mt-2.5 text-[13px] text-white/40">{subtitle}</p>

            <div className="mt-8">
              {step === 1 && (
                <div className="space-y-6">
                  <div className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-5">
                    <p className="text-[11px] uppercase tracking-[0.2em] text-white/25">Tu cuenta</p>
                    <p className="mt-1.5 truncate text-sm text-white/80">{email}</p>
                  </div>
                  <div className="space-y-3 text-[13px] text-white/45">
                    <p className="flex items-center gap-2">
                      <Check className="h-3.5 w-3.5" style={{ color: ACCENT }} /> Tu catálogo privado
                    </p>
                    <p className="flex items-center gap-2">
                      <Check className="h-3.5 w-3.5" style={{ color: ACCENT }} /> Beats y sesiones de estudio
                    </p>
                    <p className="flex items-center gap-2">
                      <Check className="h-3.5 w-3.5" style={{ color: ACCENT }} /> Lanzamientos y analíticas
                    </p>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <Field label="Nombre" value={form.first_name} onChange={(v) => set("first_name", v)} placeholder="Weber" />
                    <Field label="Apellidos" value={form.last_name} onChange={(v) => set("last_name", v)} placeholder="Cabaña" />
                  </div>
                  <div>
                    <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-white/30">Email</p>
                    <div className="w-full rounded-xl border border-white/[0.07] bg-white/[0.02] px-4 py-3 text-sm text-white/40">
                      {email}
                    </div>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div>
                  <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5">
                    <Search className="h-4 w-4 text-white/30" />
                    <input
                      value={countryQuery}
                      onChange={(e) => setCountryQuery(e.target.value)}
                      placeholder="Busca tu país…"
                      className="w-full bg-transparent text-sm text-white placeholder:text-white/25 outline-none"
                    />
                  </div>
                  <div className="mt-3 max-h-[46vh] space-y-1 overflow-y-auto pr-1">
                    {countries.map((c) => {
                      const active = form.country_of_residence === c.name;
                      return (
                        <button
                          key={c.code}
                          type="button"
                          onClick={() => set("country_of_residence", c.name)}
                          className="flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-sm transition-colors"
                          style={{
                            background: active ? "rgba(255,88,51,0.12)" : "rgba(255,255,255,0.02)",
                            color: active ? "#ff8a6a" : "rgba(255,255,255,0.65)",
                          }}
                        >
                          {c.name}
                          {active && <Check className="h-4 w-4" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {step === 4 && (
                <PhotoCropper
                  url={form.profile_photo_url}
                  uploading={uploading}
                  onPosition={setPhotoPos}
                  onPick={uploadPhoto}
                />
              )}

              {step === 5 && (
                <div className="space-y-4">
                  <Field
                    label="Nombre artístico"
                    value={form.artist_name}
                    onChange={(v) => set("artist_name", v)}
                    placeholder="Cómo suena tu proyecto"
                  />
                  <div>
                    <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-white/30">Bio</p>
                    <textarea
                      value={form.bio}
                      onChange={(e) => set("bio", e.target.value)}
                      rows={4}
                      placeholder="Cuenta en dos líneas qué haces."
                      className="w-full resize-none rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white placeholder:text-white/25 outline-none focus:border-white/30"
                    />
                  </div>
                </div>
              )}

              {step === 6 && (
                <div className="space-y-6">
                  <div className="flex items-center justify-center">
                    {form.profile_photo_url ? (
                      <img
                        src={form.profile_photo_url}
                        alt=""
                        className="h-28 w-28 rounded-full object-cover"
                        style={{
                          objectPosition: `${photoPos.x}% ${photoPos.y}%`,
                          boxShadow: `0 0 0 2px ${ACCENT}, 0 30px 70px rgba(0,0,0,0.7)`,
                        }}
                      />
                    ) : (
                      <div className="flex h-28 w-28 items-center justify-center rounded-full bg-white/[0.05]">
                        <Disc3 className="h-8 w-8 text-white/20" />
                      </div>
                    )}
                  </div>
                  <div className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-5 text-center">
                    <p className="text-lg font-bold text-white">
                      {form.artist_name || `${form.first_name} ${form.last_name}`.trim()}
                    </p>
                    <p className="mt-1 text-[12px] text-white/35">
                      {form.country_of_residence} · {email}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </AnimatePresence>

        {error && <p className="mt-4 text-[12px]" style={{ color: "#ff6b5a" }}>{error}</p>}

        <div className="mt-8 flex items-center gap-3">
          {step > 1 && (
            <button
              type="button"
              onClick={back}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-white/10 px-4 py-3 text-[12px] font-semibold text-white/55 transition-colors hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Atrás
            </button>
          )}
          <button
            type="button"
            onClick={step === TOTAL ? finish : next}
            disabled={saving || uploading}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-[13px] font-bold text-black transition-transform active:scale-[0.99] disabled:opacity-50"
            style={{ background: "#f1efe8" }}
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : step === TOTAL ? (
              <>
                Ir a Mi Catálogo <ArrowRight className="h-4 w-4" />
              </>
            ) : (
              <>
                Continuar <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

function Field({ label, value, onChange, placeholder }) {
  return (
    <div>
      <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-white/30">{label}</p>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white placeholder:text-white/25 outline-none focus:border-white/30"
      />
    </div>
  );
}
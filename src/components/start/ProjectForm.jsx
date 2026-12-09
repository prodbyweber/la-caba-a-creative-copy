import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, Flame, Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import LegalModal from "@/components/admision/LegalModal";
import Reveal from "@/components/fullaccess/Reveal";
import ProjectFormResult from "@/components/start/ProjectFormResult";
import { STEPS } from "@/components/start/ProjectFormSteps";
import { QUALIFIED_STATUS, createEmptyAdmission } from "@/lib/admissionScreens";
import { browserCountryCode } from "@/lib/phoneCountries";
import { BACKEND_STEP, TOTAL_STEPS, validateStartStep } from "@/lib/startForm";
import { trackMeta } from "@/lib/metaPixel";
import "@/components/admision/admision.css";

const tracking = () => {
  const params = new URLSearchParams(window.location.search);
  return {
    source: params.get("source") || "start",
    source_url: window.location.href,
    referrer: typeof document !== "undefined" ? document.referrer || "" : "",
    utm_source: params.get("utm_source") || "",
    utm_medium: params.get("utm_medium") || "",
    utm_campaign: params.get("utm_campaign") || "",
    utm_content: params.get("utm_content") || "",
    utm_term: params.get("utm_term") || "",
  };
};

/** Solicitud de proyecto en diez pantallas, con el mismo envío de /admision. */
export default function ProjectForm({ settings }) {
  const reduce = useReducedMotion();
  const [step, setStep] = useState(0);
  const [data, setData] = useState(() => createEmptyAdmission(browserCountryCode()));
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [result, setResult] = useState(null);
  const [phase, setPhase] = useState("form");
  const [booking, setBooking] = useState(false);
  const [legal, setLegal] = useState(null);

  const submissionRef = useRef(null);
  const honeypotRef = useRef(null);
  const cardRef = useRef(null);
  const lockRef = useRef(false);
  const startedRef = useRef(false);

  const current = STEPS[step];
  const percent = Math.round(((step + 1) / TOTAL_STEPS) * 100);
  // Solo al terminar (y con proyecto apto) la cabecera pasa a la reserva.
  const done = phase === "result" && result?.qualification_status === QUALIFIED_STATUS;
  const spots = Number(settings?.available_spots || 7);

  // El campo activo siempre queda por encima del teclado, sin capas negras.
  useEffect(() => {
    const onFocus = (event) => {
      const field = event.target;
      if (!field.matches || !field.matches("input, textarea")) return;
      [140, 380].forEach((delay) => {
        window.setTimeout(() => {
          if (document.activeElement !== field) return;
          field.scrollIntoView({ block: "center", behavior: reduce ? "auto" : "smooth" });
        }, delay);
      });
    };
    document.addEventListener("focusin", onFocus);
    return () => document.removeEventListener("focusin", onFocus);
  }, [reduce]);

  const set = (key, value) => {
    setData((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const persist = async (backendStep) => {
    const response = await base44.functions.invoke("saveAdmissionStep", {
      flow: "start",
      step: backendStep,
      submission_id: submissionRef.current?.submission_id || "",
      values: data,
      company: honeypotRef.current?.value || "",
      ...tracking(),
    });

    const body = response?.data || {};
    if (body.error) {
      const error = new Error(body.error);
      error.fields = body.errors || {};
      throw error;
    }
    if (!body.submission?.submission_id) throw new Error("No hemos podido guardar tus datos.");
    submissionRef.current = body.submission;
  };

  const finish = async () => {
    const response = await base44.functions.invoke("completeAdmission", {
      flow: "start",
      submission_id: submissionRef.current?.submission_id || "",
      values: data,
      ...tracking(),
    });

    const body = response?.data || {};
    if (body.error) {
      const error = new Error(body.error);
      error.fields = body.errors || {};
      throw error;
    }
    if (!body.submission) throw new Error("No hemos podido enviar tu solicitud.");
    submissionRef.current = body.submission;
    setResult(body.submission);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (saving || lockRef.current) return;

    const found = validateStartStep(step, data);
    if (Object.keys(found).length) {
      setErrors(found);
      return;
    }

    if (!startedRef.current) {
      startedRef.current = true;
      trackMeta("FormStart");
    }

    setSaving(true);
    setSaveError("");
    try {
      if (step < TOTAL_STEPS - 1) {
        const backendStep = BACKEND_STEP[step];
        if (backendStep) await persist(backendStep);
        setErrors({});
        setStep(step + 1);
        if (cardRef.current && cardRef.current.getBoundingClientRect().top < 0) {
          cardRef.current.scrollIntoView({ block: "start", behavior: reduce ? "auto" : "smooth" });
        }
      } else {
        lockRef.current = true;
        await finish();
        setPhase("result");
        trackMeta("FormComplete");
      }
    } catch (error) {
      lockRef.current = false;
      setSaveError(
        error?.response?.data?.error ||
          error?.message ||
          "No hemos podido guardar tus datos. Inténtalo de nuevo."
      );
      if (error?.fields) setErrors(error.fields);
    } finally {
      setSaving(false);
    }
  };

  const motionProps = reduce
    ? {}
    : {
        initial: { opacity: 0, x: 24 },
        animate: { opacity: 1, x: 0 },
        exit: { opacity: 0, x: -24 },
        transition: { duration: 0.32, ease: [0.22, 1, 0.36, 1] },
      };

  return (
    <section className="fa-formsec" id="solicitud" aria-labelledby="solicitud-title">
      <div className="fa-wrap">
        <Reveal variant="title" className="fa-formsec__head">
          {done ? (
            <>
              <h2 className="fa-display fa-h2" id="solicitud-title">
                Tu proyecto ha pasado a la siguiente etapa.
              </h2>
              <p className="fa-lead">Tu propuesta encaja con lo que buscamos.</p>
              <p className="fa-formsec__spots">
                <strong>{spots} plazas disponibles</strong>
              </p>
              <h3 className="fa-display fa-formsec__book">
                Reserva tu videollamada de descubrimiento
              </h3>
              <p className="fa-lead">
                Una conversación 1 a 1 para conocer tu música y valorar si Cabaña Full Access es
                el camino adecuado para ti.
              </p>
            </>
          ) : (
            <>
              <h2 className="fa-display fa-h2" id="solicitud-title">
                Entra a La Cabaña.
              </h2>
              <p className="fa-lead">
                Cuéntame en qué punto está tu música. Si encaja, agendamos una videollamada.
              </p>
            </>
          )}
        </Reveal>

        <form className="sf-card" onSubmit={handleSubmit} noValidate ref={cardRef}>
          <span className="sf-top" aria-hidden="true" />

          <input
            ref={honeypotRef}
            className="adm-honeypot"
            name="company"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
          />

          {phase === "form" ? (
            <>
              <header className="sf-head">
                <span className="sf-step">
                  Pregunta {step + 1} de {TOTAL_STEPS}
                </span>
                <span className="sf-pct">{percent}%</span>
              </header>

              <div className="sf-bar" aria-hidden="true">
                <span style={{ width: `${percent}%` }} />
              </div>

              <div className="sf-body">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div key={step} className="sf-screen" {...motionProps}>
                    <h3 className="sf-q">
                      {current.question}
                      {current.required ? (
                        <span className="sf-star" aria-hidden="true">
                          *
                        </span>
                      ) : null}
                    </h3>

                    {current.required ? (
                      <p className="sf-reqnote">Campo obligatorio</p>
                    ) : (
                      <p className="sf-reqnote sf-reqnote--soft">CAMPO OPCIONAL</p>
                    )}

                    {current.badge ? <span className="sf-badge">{current.badge}</span> : null}
                    {current.note ? <p className="sf-note">{current.note}</p> : null}
                    {current.hint ? <p className="sf-hint">{current.hint}</p> : null}

                    {current.body({ data, set, errors })}
                  </motion.div>
                </AnimatePresence>
              </div>

              {saveError ? <p className="sf-alert">{saveError}</p> : null}

              <div className="sf-nav">
                <button
                  type="button"
                  className="sf-back"
                  onClick={() => {
                    setErrors({});
                    setSaveError("");
                    setStep(Math.max(0, step - 1));
                  }}
                  disabled={step === 0 || saving}
                >
                  <ArrowLeft size={16} aria-hidden="true" />
                  Atrás
                </button>

                <button type="submit" className="sf-next" disabled={saving}>
                  {saving ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : null}
                  Siguiente
                  <ArrowRight size={16} aria-hidden="true" />
                </button>
              </div>
            </>
          ) : (
            <ProjectFormResult
              qualification={result?.qualification_status}
              settings={settings}
              booking={booking}
              onBook={() => setBooking(true)}
            />
          )}

          <div className="sf-foot">
            <p className="fa-plazas">
              <Flame size={12} aria-hidden="true" />
              Plazas limitadas
            </p>
            <p className="sf-foot__note">Solo agendo videollamada con los proyectos que encajan.</p>
            <p className="sf-legal">
              <button type="button" onClick={() => setLegal("privacy")}>
                Privacidad
              </button>
              <span aria-hidden="true">·</span>
              <button type="button" onClick={() => setLegal("data")}>
                Protección de datos
              </button>
            </p>
          </div>
        </form>
      </div>

      {legal ? <LegalModal doc={legal} onClose={() => setLegal(null)} /> : null}
    </section>
  );
}
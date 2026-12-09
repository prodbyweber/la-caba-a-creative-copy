import React from "react";
import BirthDateField from "@/components/start/BirthDateField";
import LongTextField from "@/components/start/LongTextField";
import ChoiceList from "@/components/admision/ChoiceList";
import CountryField from "@/components/admision/CountryField";
import PhoneField from "@/components/admision/PhoneField";
import {
  AVAILABILITY_OPTIONS,
  COMMITMENT_OPTIONS,
  DECISION_OPTIONS,
  GENRE_OPTIONS,
  MUSIC_HELP,
  MUSIC_OPTIONAL,
  RELEASE_OPTIONS,
  STAGE_OPTIONS,
  START_BUDGET_OPTIONS,
  START_TEXT,
} from "@/lib/admissionScreens";

const Error = ({ children }) => (children ? <p className="sf-error">{children}</p> : null);

const TextField = ({ id, label, value, onChange, placeholder, type = "text", ...rest }) => (
  <label className="sf-field" htmlFor={id}>
    {label ? <span className="sf-label">{label}</span> : null}
    <input
      id={id}
      className="sf-input"
      type={type}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      placeholder={placeholder}
      {...rest}
    />
  </label>
);

/** Una pregunta por pantalla, con el mismo lenguaje visual de /admision. */
export const STEPS = [
  {
    key: "identity",
    question: "¿Cómo te llamas?",
    required: true,
    body: ({ data, set, errors }) => (
      <div className="sf-fields">
        <TextField
          id="sf-first"
          label="Nombre"
          value={data.first_name}
          onChange={(value) => set("first_name", value)}
          placeholder="Tu nombre"
          autoComplete="given-name"
          autoCapitalize="words"
          autoFocus
        />
        <Error>{errors.first_name}</Error>
        <TextField
          id="sf-last"
          label="Apellido"
          value={data.last_name}
          onChange={(value) => set("last_name", value)}
          placeholder="Tu apellido"
          autoComplete="family-name"
          autoCapitalize="words"
        />
        <Error>{errors.last_name}</Error>
        <TextField
          id="sf-artist"
          label="Nombre artístico (opcional)"
          value={data.artist_name}
          onChange={(value) => set("artist_name", value)}
          placeholder="Cómo firmas tu música"
          autoCapitalize="words"
        />
        <BirthDateField value={data.birth_date} onChange={(value) => set("birth_date", value)} />
        <Error>{errors.birth_date}</Error>
      </div>
    ),
  },
  {
    key: "email",
    question: "¿Cuál es tu correo electrónico?",
    required: true,
    body: ({ data, set, errors }) => (
      <div className="sf-fields">
        <TextField
          id="sf-email"
          value={data.email}
          onChange={(value) => set("email", value)}
          placeholder="nombre@ejemplo.com"
          type="email"
          autoComplete="email"
          inputMode="email"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
        />
        <Error>{errors.email}</Error>
        <TextField
          id="sf-instagram"
          label="Instagram (opcional)"
          value={data.instagram}
          onChange={(value) => set("instagram", value)}
          placeholder="@tuusuario"
          autoComplete="off"
          inputMode="text"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
        />
      </div>
    ),
  },
  {
    key: "phone",
    question: "¿Cuál es tu teléfono?",
    required: true,
    body: ({ data, set, errors }) => (
      <div className="sf-fields">
        <PhoneField
          id="sf-phone"
          value={data.phone}
          country={data.phone_country}
          onNumber={(value) => set("phone", value)}
          onCountry={(value) => set("phone_country", value)}
          error={errors.phone}
        />
        <Error>{errors.phone}</Error>
      </div>
    ),
  },
  {
    key: "location",
    question: "¿Dónde te ubicas?",
    required: true,
    body: ({ data, set, errors }) => (
      <div className="sf-fields">
        <CountryField
          value={data.country}
          onChange={(value) => set("country", value)}
          error={errors.country}
        />
        <Error>{errors.country}</Error>
        <TextField
          id="sf-city"
          label="Ciudad (opcional)"
          value={data.city}
          onChange={(value) => set("city", value)}
          placeholder="Tu ciudad"
          autoComplete="address-level2"
          autoCapitalize="words"
        />
      </div>
    ),
  },
  {
    key: "genres",
    question: "¿Qué géneros o estilos representan tu sonido?",
    hint: "Puedes elegir varios.",
    required: true,
    body: ({ data, set, errors }) => (
      <div className="sf-fields">
        <ChoiceList
          options={GENRE_OPTIONS}
          value={data.genres}
          onChange={(value) => set("genres", value)}
          multi
          grid
        />
        <Error>{errors.genres}</Error>
      </div>
    ),
  },
  {
    key: "stage",
    question: "¿En qué etapa está tu proyecto?",
    required: true,
    body: ({ data, set, errors }) => (
      <div className="sf-fields">
        <ChoiceList
          options={STAGE_OPTIONS}
          value={data.project_stage}
          onChange={(value) => set("project_stage", value)}
        />
        <Error>{errors.project_stage}</Error>
      </div>
    ),
  },
  {
    key: "release",
    question: "¿Qué te gustaría crear en esta etapa de tu proyecto?",
    required: true,
    body: ({ data, set, errors }) => (
      <div className="sf-fields">
        <ChoiceList
          options={RELEASE_OPTIONS}
          value={data.release_type}
          onChange={(value) => set("release_type", value)}
        />
        <Error>{errors.release_type}</Error>
      </div>
    ),
  },
  {
    key: "budget",
    question: "¿Qué inversión tienes prevista para desarrollar tu proyecto musical?",
    hint: "Queremos conocer tu situación actual para recomendarte la modalidad de trabajo más adecuada.",
    required: true,
    body: ({ data, set, errors }) => (
      <div className="sf-fields">
        <ChoiceList
          options={START_BUDGET_OPTIONS}
          value={data.budget}
          onChange={(value) => set("budget", value)}
        />
        <Error>{errors.budget}</Error>
      </div>
    ),
  },
  {
    key: "commitment",
    question: "¿Qué nivel de compromiso estás dispuesto a asumir para desarrollar tu proyecto musical?",
    required: true,
    body: ({ data, set, errors }) => (
      <div className="sf-fields">
        <ChoiceList
          options={COMMITMENT_OPTIONS}
          value={data.commitment}
          onChange={(value) => set("commitment", value)}
        />
        <Error>{errors.commitment}</Error>
      </div>
    ),
  },
  {
    key: "decision",
    question: "¿La decisión de invertir en tu proyecto musical depende únicamente de ti?",
    required: true,
    body: ({ data, set, errors }) => (
      <div className="sf-fields">
        <ChoiceList
          options={DECISION_OPTIONS}
          value={data.decision_maker}
          onChange={(value) => set("decision_maker", value)}
        />
        <Error>{errors.decision_maker}</Error>
      </div>
    ),
  },
  {
    key: "description",
    question: "Cuéntanos sobre tu proyecto musical y qué te gustaría conseguir",
    hint: "Háblanos un poco sobre tu música, tu trayectoria, en qué punto estás actualmente y qué te gustaría conseguir en esta etapa.",
    body: ({ data, set }) => (
      <div className="sf-fields">
        <LongTextField
          id="sf-description"
          value={data.project_description}
          onChange={(value) => set("project_description", value)}
          placeholder="Tengo un proyecto de…, llevo trabajando en mi música…, actualmente estoy buscando…"
          rows={6}
        />
      </div>
    ),
  },
  {
    key: "music",
    question: "Comparte un enlace para escuchar tu música.",
    hint: MUSIC_HELP,
    badge: MUSIC_OPTIONAL,
    body: ({ data, set, errors }) => (
      <div className="sf-fields">
        <TextField
          id="sf-music"
          value={data.music_link}
          onChange={(value) => set("music_link", value)}
          placeholder="https://open.spotify.com/..."
          type="url"
          inputMode="url"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
        />
        <Error>{errors.music_link}</Error>
      </div>
    ),
  },
  {
    key: "availability",
    question: "¿Cuándo te gustaría comenzar?",
    hint: START_TEXT,
    required: true,
    body: ({ data, set, errors }) => (
      <div className="sf-fields">
        <ChoiceList
          options={AVAILABILITY_OPTIONS}
          value={data.availability}
          onChange={(value) => set("availability", value)}
        />
        <Error>{errors.availability}</Error>
      </div>
    ),
  },
];
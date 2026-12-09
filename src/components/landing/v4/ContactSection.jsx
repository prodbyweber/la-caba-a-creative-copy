import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Instagram, Mail, MessageCircle } from "lucide-react";
import Reveal from "./Reveal";

const waLink = (value) => {
  const digits = String(value || "").replace(/[^\d]/g, "");
  return digits ? `https://wa.me/${digits}` : "";
};

const igLink = (value) => {
  const handle = String(value || "").trim().replace(/^@/, "").replace(/^https?:\/\/[^/]+\//, "");
  return handle ? `https://www.instagram.com/${handle}` : "";
};

function Primary({ label, link }) {
  if (!label) return null;
  return (
    <Link className="ccl-btn ccl-btn--primary" to={link || "/admision"}>
      {label}
      <ArrowRight size={14} />
    </Link>
  );
}

/** Cierre: dos caminos claros y los datos de contacto que ya existen. */
export default function ContactSection({ data }) {
  const email = data.contacto_email || "";
  const whatsapp = waLink(data.contacto_whatsapp);
  const instagram = igLink(data.contacto_instagram);

  return (
    <section id="contacto" className="l4-sec l4-contact">
      <div className="ccl-wrap">
        <Reveal className="l4-contact__inner">
          <p className="ccl-eyebrow">Contacto</p>
          <h2 className="ccl-display ccl-h2">{data.contacto_title}</h2>
          {data.contacto_text ? <p className="ccl-lead">{data.contacto_text}</p> : null}

          <div className="l4-contact__ctas">
            <Primary label={data.contacto_cta1_label} link={data.contacto_cta1_link} />
            {data.contacto_cta2_label ? (
              <Link className="ccl-btn ccl-btn--ghost" to={data.contacto_cta2_link || "/reservas"}>
                {data.contacto_cta2_label}
              </Link>
            ) : null}
          </div>

          {email || whatsapp || instagram ? (
            <ul className="l4-contact__links">
              {email ? (
                <li>
                  <a href={`mailto:${email}`}>
                    <Mail size={14} aria-hidden="true" />
                    {email}
                  </a>
                </li>
              ) : null}
              {whatsapp ? (
                <li>
                  <a href={whatsapp} target="_blank" rel="noreferrer">
                    <MessageCircle size={14} aria-hidden="true" />
                    WhatsApp
                  </a>
                </li>
              ) : null}
              {instagram ? (
                <li>
                  <a href={instagram} target="_blank" rel="noreferrer">
                    <Instagram size={14} aria-hidden="true" />
                    Instagram
                  </a>
                </li>
              ) : null}
            </ul>
          ) : null}
        </Reveal>
      </div>
    </section>
  );
}
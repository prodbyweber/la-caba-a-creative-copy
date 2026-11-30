import React from "react";
import { Link } from "react-router-dom";
import { useSession } from "@/lib/sessionHome";

const LOGO =
  "https://media.base44.com/images/public/6966ddf48947f217e81ea27c/6b7c4002a_Titulo.png";

/**
 * Isotipo único de la plataforma: nunca cierra sesión.
 * Con sesión lleva al catálogo (o al panel admin), sin sesión a la landing.
 */
export default function SessionLogo({ className = "h-9 w-auto", imgClassName = "h-full w-auto" }) {
  const { home } = useSession();

  return (
    <Link to={home} className={`inline-flex items-center ${className}`} aria-label="Cabaña Creative">
      <img src={LOGO} alt="Cabaña Creative" className={imgClassName} />
    </Link>
  );
}
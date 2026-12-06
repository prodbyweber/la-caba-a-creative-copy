import React from "react";
import { Compass, LayoutGrid, Layers, Users } from "lucide-react";
import Reveal from "@/components/fullaccess/Reveal";

const ITEMS = [
  {
    icon: Compass,
    text: "Desarrollo artístico con estrategia a tu medida",
  },
  {
    icon: LayoutGrid,
    text: "Tu panel de artista para gestionar tu catálogo y desarrollar tu sonido",
  },
  {
    icon: Users,
    text: "Una red de artistas y creadores para conectar y crecer",
  },
  {
    icon: Layers,
    text: "Tres etapas, de tu sonido a tu lanzamiento: explorar, descubrir y lanzar",
  },
];

/** Qué es La Cabaña: la plataforma que acompaña al talento. */
export default function PlatformSection() {
  return (
    <section className="fa-plat" id="la-cabana">
      <div className="fa-wrap">
        <Reveal variant="title" className="fa-plat__head">
          <h2 className="fa-display fa-plat__title">
            NO ES UN CURSO. NO ES UN ESTUDIO MÁS. ES <span className="fa-grad">LA CABAÑA</span>.
          </h2>
          <p className="fa-plat__sub">
            La plataforma donde desarrollas tu sonido y tu catálogo.
          </p>
        </Reveal>

        <ul className="fa-plat__list">
          {ITEMS.map((item, index) => {
            const Icon = item.icon;
            return (
              <Reveal as="li" key={item.text} className="fa-plat__item" delay={index * 80}>
                <span className="fa-plat__icon" aria-hidden="true">
                  <Icon size={18} strokeWidth={1.6} />
                </span>
                <span>{item.text}</span>
              </Reveal>
            );
          })}
        </ul>

        <Reveal className="fa-plat__close" delay={120}>
          La Cabaña pone la plataforma. Tú pones el talento.
        </Reveal>
      </div>
    </section>
  );
}
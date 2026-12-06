import React from "react";
import {
  Compass,
  Layers,
  LayoutGrid,
  Mic,
  Music,
  Rocket,
  Sparkles,
  Users,
} from "lucide-react";
import Reveal from "@/components/fullaccess/Reveal";

const ICONS = {
  compass: Compass,
  grid: LayoutGrid,
  users: Users,
  layers: Layers,
  spark: Sparkles,
  mic: Mic,
  music: Music,
  rocket: Rocket,
};

/** Qué es La Cabaña: la plataforma que acompaña al talento. */
export default function PlatformSection({ items = [] }) {
  return (
    <section className="fa-plat" id="la-cabana">
      <div className="fa-wrap">
        <Reveal variant="title" className="fa-plat__head">
          <h2 className="fa-display fa-plat__title">
            No es un estudio más. Es <span className="fa-grad">La Cabaña</span>.
          </h2>
          <p className="fa-plat__sub">
            La plataforma donde desarrollas tu sonido y tu catálogo.
          </p>
        </Reveal>

        <ul className="fa-plat__list">
          {items.map((item, index) => {
            const Icon = ICONS[item.icon] || Sparkles;
            return (
              <Reveal as="li" key={item.id} className="fa-plat__item" delay={index * 80}>
                <span className="fa-plat__icon" aria-hidden="true">
                  <Icon size={18} strokeWidth={1.6} />
                </span>
                <span>{item.text}</span>
              </Reveal>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
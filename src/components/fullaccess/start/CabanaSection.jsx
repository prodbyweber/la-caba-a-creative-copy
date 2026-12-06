import React from "react";
import Reveal from "@/components/fullaccess/start/Reveal";
import { CABANA_CLOSE, CABANA_POINTS, CABANA_TEXT, CABANA_TITLE } from "@/lib/startVsl";

export default function CabanaSection() {
  return (
    <section className="vsl-sec vsl-sec--clean" id="la-cabana">
      <div className="fa-wrap">
        <Reveal as="h2" className="fa-display vsl-big">
          {CABANA_TITLE}
        </Reveal>

        <Reveal as="p" delay={80} className="vsl-lead">
          {CABANA_TEXT}
        </Reveal>

        <ul className="vsl-points">
          {CABANA_POINTS.map((point, index) => (
            <Reveal as="li" key={point} delay={index * 80} className="vsl-point">
              {point}
            </Reveal>
          ))}
        </ul>

        <Reveal as="p" delay={120} className="vsl-close">
          {CABANA_CLOSE}
        </Reveal>
      </div>
    </section>
  );
}
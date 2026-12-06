import React from "react";
import Reveal from "@/components/fullaccess/start/Reveal";
import { SOUNDS, SOUNDS_CLOSE } from "@/lib/startVsl";

export default function SoundsSection() {
  return (
    <section className="vsl-sec vsl-sec--mid vsl-sec--line" id="te-suena">
      <div className="fa-wrap">
        <Reveal as="h2" className="fa-display vsl-big">
          ¿Te suena?
        </Reveal>

        <div className="vsl-quotes">
          {SOUNDS.map((quote, index) => (
            <Reveal as="p" key={quote} delay={index * 80} className="vsl-quote">
              {quote}
            </Reveal>
          ))}
        </div>

        <Reveal as="p" delay={120} className="vsl-close">
          {SOUNDS_CLOSE}
        </Reveal>
      </div>
    </section>
  );
}
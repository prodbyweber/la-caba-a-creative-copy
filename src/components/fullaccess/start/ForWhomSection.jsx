import React from "react";
import { Check, X } from "lucide-react";
import Reveal from "@/components/fullaccess/start/Reveal";
import { FIT } from "@/lib/startVsl";

export default function ForWhomSection() {
  return (
    <section className="vsl-sec vsl-sec--clean" id="para-quien">
      <div className="fa-wrap">
        <Reveal as="h2" className="fa-display vsl-big">
          ¿Para quién es La Cabaña?
        </Reveal>

        <div className="vsl-fit">
          <Reveal>
            <h3 className="vsl-fit__title">Es para ti si:</h3>
            <ul className="vsl-fit__list">
              {FIT.yes.map((item) => (
                <li key={item}>
                  <Check size={15} aria-hidden="true" color="#ff5833" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={80}>
            <h3 className="vsl-fit__title vsl-fit__title--no">No es para ti si:</h3>
            <ul className="vsl-fit__list">
              {FIT.no.map((item) => (
                <li key={item}>
                  <X size={15} aria-hidden="true" color="rgba(241,239,232,0.4)" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>

        <Reveal as="p" delay={120} className="vsl-close">
          {FIT.closing}
        </Reveal>
      </div>
    </section>
  );
}
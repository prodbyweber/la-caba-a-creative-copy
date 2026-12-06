import React from "react";
import Reveal from "@/components/fullaccess/start/Reveal";
import CtaButton from "@/components/fullaccess/start/CtaButton";
import { CLOSING_TITLE } from "@/lib/startVsl";

export default function ClosingSection({ unlocked, pulse, onCta, onLockedClick }) {
  return (
    <section className="vsl-closing" id="cierre">
      <div className="fa-wrap">
        <Reveal as="h2" className="fa-display vsl-closing__title">
          {CLOSING_TITLE}
        </Reveal>

        <div className="vsl-closing__cta" id="end-cta">
          <CtaButton
            unlocked={unlocked}
            pulse={pulse}
            onClick={unlocked ? onCta : onLockedClick}
          />
        </div>
      </div>
    </section>
  );
}
import React from "react";
import MethodologyStage from "@/components/fullaccess/MethodologyStage";
import { METHOD_STAGES, METHOD_TITLE, METHOD_SUBTITLE } from "@/lib/methodologyStages";

export default function Methodology({ settings = {} }) {
  return (
    <section className="fa-method" id="metodologia">
      <div className="fa-wrap">
        <div className="fa-sec-head">
          <span className="fa-eyebrow">Workflow</span>
          <h2 className="fa-display fa-h2">{METHOD_TITLE}</h2>
          <p className="fa-lead">{METHOD_SUBTITLE}</p>
        </div>

        <div className="fa-mstages">
          {METHOD_STAGES.map((stage) => (
            <MethodologyStage
              key={stage.num}
              stage={stage}
              studioUrl={settings.studio_video_url}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
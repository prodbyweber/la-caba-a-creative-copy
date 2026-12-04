import React from "react";
import DemoMasterRow from "@/components/fullaccess/DemoMasterRow";

/** Demo & Master dentro de la sección de artistas. */
export default function DemoMasterSection({ demos = [] }) {
  return (
    <section className="fa-dmsec" id="demo-master">
      <DemoMasterRow projects={demos} />
    </section>
  );
}
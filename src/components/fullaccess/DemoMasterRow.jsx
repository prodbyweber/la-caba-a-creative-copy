import React from "react";
import DemoMasterCard from "@/components/fullaccess/DemoMasterCard";

/** Demo & Master: solo proyectos con demo y master reales. */
export default function DemoMasterRow({ projects = [] }) {
  const list = projects.filter(
    (item) => item.is_visible !== false && item.demo_audio_url && item.master_audio_url
  );

  if (!list.length) return null;

  return (
    <div className="fa-dm">
      <div className="fa-dm__grid">
        {list.map((item) => (
          <DemoMasterCard key={item.id || item.artist} demo={item} />
        ))}
      </div>
    </div>
  );
}
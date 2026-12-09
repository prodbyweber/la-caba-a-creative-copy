import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { mergeLanding } from "@/lib/landing4Defaults";

/** Carga el contenido editable de la landing pública. */
export function useLandingPage() {
  const [data, setData] = useState(null);

  useEffect(() => {
    let alive = true;
    base44.entities.LandingPage.list("-created_date", 1)
      .then((rows) => {
        if (alive) setData(mergeLanding(rows?.[0] || null));
      })
      .catch(() => {
        if (alive) setData(mergeLanding(null));
      });
    return () => {
      alive = false;
    };
  }, []);

  return { data, loading: !data };
}
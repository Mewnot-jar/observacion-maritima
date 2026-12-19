"use client";

import { useEffect } from "react";
import type { Observation } from "@/lib/api";
import { timeAgo } from "@/lib/format";
import { getKind, statusText, countText } from "@/lib/sighting";
import { SightingRow } from "@/components/SightingRow";
import { useFeedSelection } from "@/components/FeedSelection";

export function FeedList({ observations }: { observations: Observation[] }) {
  const selection = useFeedSelection();
  const selectedId = selection?.selectedId ?? null;

  // Si el punto se eligió en el mapa, deja su fila a la vista en la lista
  useEffect(() => {
    if (!selectedId) return;
    document
      .getElementById(`row-${selectedId}`)
      ?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [selectedId]);

  return (
    <>
      {observations.map((obs) => {
        const kind = getKind(obs);
        return (
          <div
            key={obs.id}
            id={`row-${obs.id}`}
            // En escritorio, tocar una fila la selecciona en vez de abrir el detalle.
            // En móvil (menos de 1024px) no se intercepta nada.
            onClickCapture={(e) => {
              if (!selection) return;
              if (e.metaKey || e.ctrlKey || e.shiftKey) return; // "abrir en pestaña nueva" sigue funcionando
              if (!window.matchMedia("(min-width: 1024px)").matches) return;
              e.preventDefault();
              selection.setSelectedId(obs.id);
            }}
          >
            <SightingRow
              href={`/observaciones/${obs.id}`}
              kind={kind}
              name={obs.species_common_name ?? "Sin identificar"}
              latinName={obs.species_scientific_name ?? undefined}
              meta={[
                obs.location_name ?? "Ubicación sin nombre",
                countText(obs.individual_count),
                statusText(obs, kind),
              ].filter((part): part is string => Boolean(part))}
              when={timeAgo(obs.observed_at)}
              selected={obs.id === selectedId}
            />
          </div>
        );
      })}
    </>
  );
}
"use client";

import { useState } from "react";
import Link from "next/link";
import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import type { Observation } from "@/lib/api";
import { timeAgo } from "@/lib/format";
import { getKind } from "@/lib/sighting";
import { sightingIcon } from "@/lib/map-icons";
import { ArrowRightIcon } from "@/components/Icons";
import { SightingSymbol } from "@/components/SightingSymbol";

const DEFAULT_CENTER: [number, number] = [-20.22, -70.15];

// Un toque en el mapa (fuera de un marcador) quita la selección
function ClearOnMapClick({ onClear }: { onClear: () => void }) {
  useMapEvents({ click: onClear });
  return null;
}

export function ObservationMap({ observations }: { observations: Observation[] }) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = observations.find((o) => o.id === selectedId) ?? null;

  return (
    <div className="relative h-full w-full">
      {/* "isolate" encierra las capas internas de Leaflet para que no tapen nada de afuera */}
      <div className="absolute inset-0 isolate">
        <MapContainer center={DEFAULT_CENTER} zoom={12} scrollWheelZoom className="h-full w-full">
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <ClearOnMapClick onClear={() => setSelectedId(null)} />

          {observations.map((obs) => (
            <Marker
              key={obs.id}
              position={[obs.latitude, obs.longitude]}
              icon={sightingIcon(getKind(obs), obs.id === selectedId)}
              title={obs.species_common_name ?? "Sin identificar"}
              eventHandlers={{ click: () => setSelectedId(obs.id) }}
            />
          ))}
        </MapContainer>
      </div>

      {selected && <SelectedCard obs={selected} />}
    </div>
  );
}

// Tarjeta del avistamiento seleccionado. Va un poco arriba del borde
// (bottom-8) para no tapar la atribución de OpenStreetMap.
function SelectedCard({ obs }: { obs: Observation }) {
  const name = obs.species_common_name ?? "Sin identificar";

  return (
    <div className="absolute inset-x-3 bottom-8 z-10 flex items-center gap-3 rounded-[14px] border border-ink bg-surface p-3.5 lg:right-auto lg:w-[380px]">
      <SightingSymbol kind={getKind(obs)} />
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="font-display text-[17px] font-bold leading-[22px] text-ink">{name}</span>
        {obs.species_scientific_name && (
          <span className="font-latin text-xs italic text-muted">{obs.species_scientific_name}</span>
        )}
        <span className="text-[13px] text-ink">
          {obs.location_name ?? "Ubicación sin nombre"} · {timeAgo(obs.observed_at)}
        </span>
      </div>
      <Link
        href={`/observaciones/${obs.id}`}
        aria-label={`Ver detalle de ${name}`}
        className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-[10px] bg-ink text-surface"
      >
        <ArrowRightIcon />
      </Link>
    </div>
  );
}
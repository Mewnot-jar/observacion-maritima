"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { Map as LeafletMap } from "leaflet";
import {
  MapContainer,
  TileLayer,
  Marker,
  ZoomControl,
  useMap,
  useMapEvents,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";
import type { Observation } from "@/lib/api";
import { timeAgo } from "@/lib/format";
import { getKind } from "@/lib/sighting";
import { sightingIcon } from "@/lib/map-icons";
import { ArrowRightIcon, LocateIcon } from "@/components/Icons";
import { SightingSymbol } from "@/components/SightingSymbol";
import { useRouter } from "next/navigation";
import { useFeedSelection } from "@/components/FeedSelection";

const DEFAULT_CENTER: [number, number] = [-20.22, -70.15];

// Filtros: el valor coincide con el campo "category" de los avistamientos
const FILTERS = [
  { value: "all", label: "Todas" },
  { value: "ave", label: "Aves" },
  { value: "mamifero_marino", label: "Mamíferos marinos" },
  { value: "pez", label: "Peces" },
];

// Un toque en el mapa (fuera de un marcador) quita la selección
function ClearOnMapClick({ onClear }: { onClear: () => void }) {
  useMapEvents({ click: onClear });
  return null;
}

// Entrega la instancia del mapa al componente de afuera (para mover el mapa desde el botón)
function MapReady({ onReady }: { onReady: (map: LeafletMap) => void }) {
  const map = useMap();
  useEffect(() => {
    onReady(map);
  }, [map, onReady]);
  return null;
}

export function ObservationMap({
  observations,
  preview = false, // vista previa: mapa chico del Inicio, sin controles
}: {
  observations: Observation[];
  preview?: boolean;
}) {
  const router = useRouter();
  const shared = useFeedSelection(); // existe en Inicio; en /mapa es null
  const [localId, setLocalId] = useState<string | null>(null);
  const selectedId = shared ? shared.selectedId : localId;
  const setSelectedId = shared ? shared.setSelectedId : setLocalId;
  const [filter, setFilter] = useState("all");
  const [map, setMap] = useState<LeafletMap | null>(null);
  const [locateError, setLocateError] = useState<string | null>(null);

  // Avistamientos que pasan el filtro; la tarjeta solo muestra uno que siga visible
  const visible = observations.filter(
    (o) => filter === "all" || o.category === filter,
  );
  const selected = visible.find((o) => o.id === selectedId) ?? null;
  useEffect(() => {
    if (preview || !map || !selected) return;
    map.panTo([selected.latitude, selected.longitude]);
  }, [map, preview, selected]);

  // Centra el mapa en la ubicación de la persona
  function locate() {
    if (!map) return;
    setLocateError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => map.flyTo([pos.coords.latitude, pos.coords.longitude], 15),
      () => {
        setLocateError("No se pudo acceder a tu ubicación.");
        window.setTimeout(() => setLocateError(null), 4000);
      },
    );
  }
  return (
    <div className="relative h-full w-full">
      {/* "isolate" encierra las capas internas de Leaflet para que no tapen nada de afuera */}
      <div className="absolute inset-0 isolate">
        <MapContainer
          center={DEFAULT_CENTER}
          zoom={12}
          scrollWheelZoom={!preview}
          zoomControl={false}
          className="h-full w-full"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {!preview && <ZoomControl position="bottomright" />}
          <MapReady onReady={setMap} />
          <ClearOnMapClick onClear={() => setSelectedId(null)} />

          {visible.map((obs) => (
            <Marker
              key={obs.id}
              position={[obs.latitude, obs.longitude]}
              icon={sightingIcon(getKind(obs), obs.id === selectedId)}
              title={obs.species_common_name ?? "Sin identificar"}
              eventHandlers={{
                click: () =>
                  preview
                    ? router.push(`/observaciones/${obs.id}`)
                    : setSelectedId(obs.id),
              }}
            />
          ))}
        </MapContainer>
      </div>

      {/* Todo lo de abajo (chips, ubicación, tarjeta) solo se muestra en el mapa completo */}
      {!preview && (
        <>
          <div
            role="group"
            aria-label="Filtrar por categoría"
            className="absolute inset-x-3 top-3 z-10 flex gap-2 overflow-x-auto"
          >
            {FILTERS.map((f) => (
              <button
                key={f.value}
                type="button"
                aria-pressed={filter === f.value}
                onClick={() => setFilter(f.value)}
                className={`min-h-[44px] flex-shrink-0 rounded-[10px] border border-ink px-4 text-sm ${
                  filter === f.value
                    ? "bg-ink font-semibold text-surface"
                    : "bg-surface font-medium text-ink"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {locateError && (
            <p
              role="alert"
              className="absolute left-3 top-[68px] z-10 rounded-[10px] border border-alert bg-alert-tint px-3 py-2 text-sm font-semibold text-alert-text"
            >
              {locateError}
            </p>
          )}

          <button
            type="button"
            onClick={locate}
            aria-label="Ir a mi ubicación"
            className="absolute right-3 bottom-[132px] z-10 flex h-11 w-11 items-center justify-center rounded-xl border border-ink bg-surface text-ink lg:bottom-[112px]"
          >
            <LocateIcon />
          </button>

          {selected && <SelectedCard obs={selected} />}
        </>
      )}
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
        <span className="font-display text-[17px] font-bold leading-[22px] text-ink">
          {name}
        </span>
        {obs.species_scientific_name && (
          <span className="font-latin text-xs italic text-muted">
            {obs.species_scientific_name}
          </span>
        )}
        <span className="text-[13px] text-ink">
          {obs.location_name ?? "Ubicación sin nombre"} ·{" "}
          {timeAgo(obs.observed_at)}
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

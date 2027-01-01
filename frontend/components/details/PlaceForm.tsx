"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { Spinner } from "@/components/Spinner";
import type { LatLng } from "@/lib/observation-draft";

// El mapa necesita el navegador: se carga sin SSR
const LocationPicker = dynamic(
  () => import("@/components/LocationPicker").then((mod) => mod.LocationPicker),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full items-center justify-center bg-surface-alt text-sm text-muted">
        Cargando mapa…
      </div>
    ),
  },
);

// Contenido de la hoja "Lugar": mapa, botón de GPS y nombre del lugar.
// Lo elegido se guarda junto al tocar "Guardar".
export function PlaceForm({
  position: initialPosition,
  locationName,
  onSave,
}: {
  position: LatLng;
  locationName: string | null;
  onSave: (position: LatLng, locationName: string) => void;
}) {
  const [position, setPosition] = useState(initialPosition);
  const [name, setName] = useState(locationName ?? "");
  const [locating, setLocating] = useState(false); // botón "Usar mi ubicación"
  const [gpsError, setGpsError] = useState(false);
  // Al cambiar, el mapa se vuelve a crear para centrarse en la nueva ubicación
  const [mapKey, setMapKey] = useState(0);

  // Pide el GPS del dispositivo y mueve el punto
  function locateMe() {
    if (!navigator.geolocation) {
      setGpsError(true);
      return;
    }
    setLocating(true);
    setGpsError(false);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setPosition({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setMapKey((k) => k + 1);
        setLocating(false);
      },
      () => {
        setGpsError(true);
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10_000 },
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSave(position, name.trim());
      }}
      className="flex flex-col gap-3 p-4"
    >
      {/* "isolate" mantiene los controles del mapa por debajo de la hoja */}
      <div className="isolate h-52 overflow-hidden rounded-xl border border-ink">
        <LocationPicker
          key={mapKey}
          position={position}
          zoom={14}
          onChange={setPosition}
        />
      </div>

      <div className="flex items-center justify-between gap-3">
        <span className="text-[13px] leading-4 text-muted">
          Toca el mapa para mover el punto
        </span>
        <button
          type="button"
          onClick={locateMe}
          disabled={locating}
          className="flex min-h-[44px] flex-shrink-0 items-center gap-2 rounded-[10px] border border-ink px-3 text-sm font-semibold text-ink disabled:opacity-60"
        >
          {locating && <Spinner size={14} />}
          Usar mi ubicación
        </button>
      </div>

      {gpsError && (
        <p role="status" className="text-[13px] font-semibold text-alert-text">
          No pudimos usar tu ubicación. Toca el mapa para marcar dónde fue.
        </p>
      )}

      <input
        type="text"
        aria-label="Nombre del lugar (opcional)"
        placeholder="Nombre del lugar (ej: Playa Cavancha)"
        value={name}
        onChange={(e) => setName(e.target.value)}
        className="h-12 w-full rounded-[10px] border border-faint bg-white px-3.5 text-[15px] text-ink placeholder:text-faint"
      />

      <button
        type="submit"
        className="h-12 rounded-[10px] bg-ink text-[15px] font-semibold text-surface"
      >
        Guardar
      </button>
    </form>
  );
}
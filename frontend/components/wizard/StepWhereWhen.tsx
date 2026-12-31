"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { ClockIcon, PinIcon } from "@/components/Icons";
import { Spinner } from "@/components/Spinner";
import { useIsDesktop } from "@/lib/use-is-desktop";
import {
  DEFAULT_POSITION,
  toDatetimeLocal,
  type Draft,
} from "@/lib/observation-draft";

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

// Fila con ícono, lo que se detectó solo y un botón para cambiarlo
function AutoRow({
  icon,
  strong,
  soft,
  actionLabel,
  onAction,
  expanded,
}: {
  icon: React.ReactNode;
  strong: string;
  soft?: string;
  actionLabel: string;
  onAction: () => void;
  expanded?: boolean;
}) {
  return (
    <div className="flex min-h-[52px] items-center gap-2.5 rounded-xl border border-hairline bg-white px-3.5">
      <span className="flex flex-shrink-0 text-accent">{icon}</span>
      <p className="min-w-0 flex-1 text-[15px] text-ink">
        <span className="font-semibold">{strong}</span>
        {soft && <span className="text-muted"> {soft}</span>}
      </p>
      <button
        type="button"
        onClick={onAction}
        aria-expanded={expanded}
        className="min-h-[44px] flex-shrink-0 px-1 text-sm font-semibold text-ink underline"
      >
        {actionLabel}
      </button>
    </div>
  );
}

// "29 dic, 14:05"
function formatWhen(local: string) {
  return new Date(local).toLocaleString("es-CL", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

// Paso 3: dónde y cuándo. La ubicación y la hora se detectan solas; la persona solo las cambia si hace falta.
export function StepWhereWhen({
  draft,
  update,
}: {
  draft: Draft;
  update: (patch: Partial<Draft>) => void;
}) {
  const isDesktop = useIsDesktop();
  const { position, locationSource } = draft;

  const [editingPlace, setEditingPlace] = useState(false);
  const [editingTime, setEditingTime] = useState(false);
  const [locating, setLocating] = useState(false); // botón "Usar mi ubicación"
  const [gpsError, setGpsError] = useState(false);
  // Al cambiar, el mapa se vuelve a crear para centrarse en la nueva ubicación
  const [mapKey, setMapKey] = useState(0);
  // Hora actual, para mostrar "Ahora · hoy 16:40" y no dejar elegir el futuro
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(id);
  }, []);

  // La primera vez que se abre el paso se pide la ubicación del dispositivo.
  // Si no se puede (permiso negado, sin señal), se usa el punto por defecto.
  useEffect(() => {
    if (locationSource !== null) return;
    navigator.geolocation?.getCurrentPosition(
      (pos) =>
        update({
          position: { lat: pos.coords.latitude, lng: pos.coords.longitude },
          locationSource: "gps",
        }),
      () => update({ position: DEFAULT_POSITION, locationSource: "default" }),
      { enableHighAccuracy: true, timeout: 10_000 },
    );
  }, [locationSource, update]);

  // Botón "Usar mi ubicación": vuelve a pedir el GPS
  function locateMe() {
    setLocating(true);
    setGpsError(false);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        update({
          position: { lat: pos.coords.latitude, lng: pos.coords.longitude },
          locationSource: "gps",
        });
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

  // Si la persona no responde al permiso, puede elegir el lugar a mano
  function chooseOnMap() {
    update({ position: DEFAULT_POSITION, locationSource: "manual" });
    setEditingPlace(true);
  }

  const placeIsOpen = editingPlace || locationSource === "default";
  // En computador el mapa se ve siempre; en celular, solo al cambiar la ubicación
  const showMap = position !== null && (isDesktop || placeIsOpen);

  const placeName = draft.locationName.trim();
  const placeStrong =
    placeName ||
    (locationSource === null
      ? "Buscando tu ubicación…"
      : locationSource === "gps"
        ? "Tu ubicación"
        : locationSource === "manual"
          ? "Ubicación elegida"
          : "Iquique");
  const placeSoft =
    locationSource === "gps"
      ? "· con el GPS"
      : locationSource === "manual"
        ? "· en el mapa"
        : locationSource === "default"
          ? "· ubicación aproximada"
          : undefined;

  const time = now.toLocaleTimeString("es-CL", {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div className="flex flex-col gap-3">
      {/* Dónde */}
      <AutoRow
        icon={locationSource === null ? <Spinner size={20} /> : <PinIcon />}
        strong={placeStrong}
        soft={placeSoft}
        actionLabel={locationSource === null ? "Elegir en el mapa" : "Cambiar"}
        onAction={
          locationSource === null
            ? chooseOnMap
            : () => setEditingPlace((open) => !open)
        }
        expanded={locationSource === null ? undefined : placeIsOpen}
      />

      {position === null && (
        <div
          aria-hidden="true"
          className="hidden h-[190px] rounded-xl bg-surface-alt lg:block"
        />
      )}
      {showMap && position && (
        <div className="isolate h-52 overflow-hidden rounded-xl border border-ink lg:h-[190px]">
          <LocationPicker
            key={mapKey}
            position={position}
            zoom={14}
            onChange={(pos) =>
              update({ position: pos, locationSource: "manual" })
            }
          />
        </div>
      )}
      {placeIsOpen && position && (
        <div className="flex flex-col gap-2">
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
          {(locationSource === "default" || gpsError) && (
            <p role="status" className="text-[13px] font-semibold text-alert-text">
              No pudimos usar tu ubicación. Toca el mapa para marcar dónde fue.
            </p>
          )}
          <input
            type="text"
            aria-label="Nombre del lugar (opcional)"
            placeholder="Nombre del lugar (ej: Playa Cavancha)"
            value={draft.locationName}
            onChange={(e) => update({ locationName: e.target.value })}
            className="h-12 w-full rounded-[10px] border border-faint bg-white px-3.5 text-[15px] text-ink placeholder:text-faint"
          />
        </div>
      )}

      {/* Cuándo */}
      <AutoRow
        icon={<ClockIcon />}
        strong={draft.observedAt ? formatWhen(draft.observedAt) : "Ahora"}
        soft={draft.observedAt ? undefined : `· hoy ${time}`}
        actionLabel="Cambiar"
        onAction={() => setEditingTime((open) => !open)}
        expanded={editingTime}
      />
      {editingTime && (
        <div className="flex flex-col gap-1">
          <input
            type="datetime-local"
            aria-label="Fecha y hora del avistamiento"
            max={toDatetimeLocal(now)}
            value={draft.observedAt ?? toDatetimeLocal(now)}
            onChange={(e) => update({ observedAt: e.target.value || null })}
            className="h-12 w-full rounded-[10px] border border-faint bg-white px-3.5 text-[15px] text-ink"
          />
          {draft.observedAt && (
            <button
              type="button"
              onClick={() => {
                update({ observedAt: null });
                setEditingTime(false);
              }}
              className="min-h-[44px] self-start text-sm font-semibold text-ink underline"
            >
              Volver a «Ahora»
            </button>
          )}
        </div>
      )}

      {/* Alerta: toda la fila es un interruptor */}
      <button
        type="button"
        role="switch"
        aria-checked={draft.isAlert}
        onClick={() => update({ isAlert: !draft.isAlert })}
        className={`flex w-full items-center gap-3 rounded-xl border p-3.5 text-left ${
          draft.isAlert
            ? "border-alert bg-alert-tint"
            : "border-hairline bg-white"
        }`}
      >
        <span className="flex flex-1 flex-col gap-0.5">
          <span
            className={`text-[15px] font-semibold ${
              draft.isAlert ? "text-alert-text" : "text-ink"
            }`}
          >
            Es una alerta
          </span>
          <span
            className={`text-[13px] leading-4 ${
              draft.isAlert ? "text-alert-text" : "text-muted"
            }`}
          >
            {draft.isAlert
              ? "Animal varado, herido o muerto. No te acerques ni lo toques."
              : "Animal varado, herido o muerto."}
          </span>
        </span>
        <span
          aria-hidden="true"
          className={`flex h-8 w-[52px] flex-shrink-0 items-center rounded-2xl border-2 px-[3px] ${
            draft.isAlert
              ? "justify-end border-ink bg-ink"
              : "justify-start border-faint bg-white"
          }`}
        >
          <span
            className={`h-5 w-5 rounded-full ${
              draft.isAlert ? "bg-sun" : "bg-faint"
            }`}
          />
        </span>
      </button>
    </div>
  );
}
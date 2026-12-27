"use client";

import { useState, type SubmitEvent } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { SpeciesAutocomplete } from "@/components/SpeciesAutocomplete";
import { Spinner } from "@/components/Spinner";
import type { Observation } from "@/lib/api";


const LocationPicker = dynamic(
  () => import("@/components/LocationPicker").then((mod) => mod.LocationPicker),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-40 items-center justify-center bg-surface-alt text-sm text-muted">
        Cargando mapa…
      </div>
    ),
  },
);

const CATEGORIES = [
  { value: "ave", label: "Ave" },
  { value: "mamifero_marino", label: "Mamífero marino" },
  { value: "pez", label: "Pez" },
  { value: "invertebrado", label: "Invertebrado" },
  { value: "alga_flora", label: "Alga / flora" },
  { value: "otro", label: "Otro" },
];
const INDIVIDUAL_COUNTS = ["1", "2-5", "6-20", "+20"];
const CONFIDENCE_LEVELS = [
  { value: "segura", label: "Segura" },
  { value: "bastante_segura", label: "Bastante segura" },
  { value: "no_segura", label: "No estoy seguro" },
];
// Estilos comunes del formulario (se repiten en muchos campos)
const LABEL = "text-sm font-semibold text-ink";
const INPUT =
  "h-12 w-full rounded-[10px] border border-faint bg-white px-3.5 text-[15px] text-ink placeholder:text-faint";

// Chip seleccionable: relleno oscuro si está activo, solo borde si no
function chipClass(active: boolean) {
  return `min-h-[44px] rounded-[10px] border border-ink px-3.5 text-sm ${
    active
      ? "bg-ink font-semibold text-surface"
      : "bg-transparent font-medium text-ink"
  }`;
}
type Species = {
  id: string;
  common_name: string;
  scientific_name: string | null;
  category: string;
};

// datetime-local necesita "YYYY-MM-DDTHH:mm", sin segundos ni zona horaria
function toDatetimeLocal(iso: string): string {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function ObservationForm({
  mode,
  observation,
}: {
  mode: "create" | "edit";
  observation?: Observation; // solo en modo "edit"
}) {
  const router = useRouter();
  const supabase = createClient();

  const [category, setCategory] = useState<string | null>(
    observation?.category ?? null,
  );
  const [species, setSpecies] = useState<Species | null>(
    observation?.species_id
      ? {
          id: observation.species_id,
          common_name: observation.species_common_name ?? "",
          scientific_name: observation.species_scientific_name,
          category: observation.category ?? "",
        }
      : null,
  );
  const [observedAt, setObservedAt] = useState(
    observation ? toDatetimeLocal(observation.observed_at) : "",
  );
  const [position, setPosition] = useState({
    lat: observation?.latitude ?? -20.22,
    lng: observation?.longitude ?? -70.152,
  });
  const [locationName, setLocationName] = useState(
    observation?.location_name ?? "",
  );
  const [individualCount, setIndividualCount] = useState(
    observation?.individual_count ?? "1",
  );
  const [behavior, setBehavior] = useState(observation?.behavior ?? "");
  const [confidenceLevel, setConfidenceLevel] = useState(
    observation?.confidence_level ?? "segura",
  );
  const [isAlert, setIsAlert] = useState(observation?.is_alert ?? false);
  const [notes, setNotes] = useState(observation?.notes ?? "");
  const [photos, setPhotos] = useState<File[]>([]);

  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function useMyLocation() {
    navigator.geolocation.getCurrentPosition(
      (pos) =>
        setPosition({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => setError("No se pudo acceder a tu ubicación."),
    );
  }

  async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    if (!category) {
      setError("Selecciona una categoría.");
      return;
    }
    if (!observedAt) {
      setError("Indica la fecha y hora del avistamiento.");
      return;
    }

    setSubmitting(true);

    const { data } = await supabase.auth.getSession();
    const token = data.session?.access_token;

    if (!token) {
      setError("Debes iniciar sesión.");
      setSubmitting(false);
      return;
    }

    const body = {
      species_id: species?.id ?? null,
      category,
      observed_at: new Date(observedAt).toISOString(),
      latitude: position.lat,
      longitude: position.lng,
      location_name: locationName || null,
      individual_count: individualCount,
      behavior: behavior || null,
      confidence_level: confidenceLevel,
      notes: notes || null,
      is_alert: isAlert,
    };

    const url =
      mode === "create"
        ? `${process.env.NEXT_PUBLIC_API_URL}/api/observations`
        : `${process.env.NEXT_PUBLIC_API_URL}/api/observations/${observation!.id}`;

    const res = await fetch(url, {
      method: mode === "create" ? "POST" : "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      setSubmitting(false);
      setError("No se pudo guardar la observación. Intenta de nuevo.");
      return;
    }

    const saved = await res.json();

    if (mode === "create") {
      for (const photo of photos) {
        const formData = new FormData();
        formData.append("file", photo);
        await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/observations/${saved.id}/media`,
          {
            method: "POST",
            headers: { Authorization: `Bearer ${token}` },
            body: formData,
          },
        );
      }
      router.push("/");
    } else {
      router.push(`/observaciones/${saved.id}`);
    }
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      {/* Categoría */}
      <fieldset className="flex flex-col">
        <legend className={`${LABEL} mb-2`}>Categoría</legend>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((c) => (
            <button
              key={c.value}
              type="button"
              aria-pressed={category === c.value}
              onClick={() => setCategory(c.value)}
              className={chipClass(category === c.value)}
            >
              {c.label}
            </button>
          ))}
        </div>
      </fieldset>

      {/* Especie (el autocompletado se restiliza en la siguiente etapa) */}
      <div className="flex flex-col gap-2">
        <span className={LABEL}>
          Especie <span className="font-normal text-muted">(opcional)</span>
        </span>
        <SpeciesAutocomplete value={species} onSelect={setSpecies} />
      </div>

      {/* Ubicación: mapa con pin, ayuda, botón y nombre del lugar */}
      <div className="flex flex-col gap-2">
        <span className={LABEL}>Ubicación</span>
        <div className="isolate h-40 overflow-hidden rounded-xl border border-ink lg:h-64">
          <LocationPicker position={position} onChange={setPosition} />
        </div>
        <div className="flex items-center justify-between gap-3">
          <span className="text-[13px] leading-4 text-muted">
            Toca el mapa para mover el pin
          </span>
          <button
            type="button"
            onClick={useMyLocation}
            className="min-h-[44px] flex-shrink-0 rounded-[10px] border border-ink px-3 text-sm font-semibold text-ink"
          >
            Usar mi ubicación
          </button>
        </div>
        <input
          type="text"
          aria-label="Nombre del lugar"
          placeholder="Nombre del lugar (ej: Playa Cavancha)"
          value={locationName}
          onChange={(e) => setLocationName(e.target.value)}
          className={INPUT}
        />
      </div>

      {/* Fecha y hora */}
      <label className="flex flex-col gap-2">
        <span className={LABEL}>Fecha y hora</span>
        <input
          type="datetime-local"
          required
          value={observedAt}
          onChange={(e) => setObservedAt(e.target.value)}
          className={INPUT}
        />
      </label>

      {/* Cantidad de individuos */}
      <fieldset className="flex flex-col">
        <legend className={`${LABEL} mb-2`}>Cantidad de individuos</legend>
        <div className="flex flex-wrap gap-2">
          {INDIVIDUAL_COUNTS.map((n) => (
            <button
              key={n}
              type="button"
              aria-pressed={individualCount === n}
              onClick={() => setIndividualCount(n)}
              className={chipClass(individualCount === n)}
            >
              {n}
            </button>
          ))}
        </div>
      </fieldset>
      {/* Nivel de confianza: control segmentado de tres opciones */}
      <fieldset className="flex flex-col">
        <legend className={`${LABEL} mb-2`}>Nivel de confianza</legend>
        <div
          role="radiogroup"
          className="flex overflow-hidden rounded-[10px] border border-ink"
        >
          {CONFIDENCE_LEVELS.map((c, i) => (
            <button
              key={c.value}
              type="button"
              role="radio"
              aria-checked={confidenceLevel === c.value}
              onClick={() => setConfidenceLevel(c.value)}
              className={`min-h-[44px] flex-1 px-1 text-[13px] leading-tight ${
                i > 0 ? "border-l border-ink" : ""
              } ${
                confidenceLevel === c.value
                  ? "bg-ink font-semibold text-surface"
                  : "bg-transparent font-medium text-ink"
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
      </fieldset>

      {/* Comportamiento */}
      <label className="flex flex-col gap-2">
        <span className={LABEL}>
          Comportamiento{" "}
          <span className="font-normal text-muted">(opcional)</span>
        </span>
        <input
          type="text"
          placeholder="Ej: alimentándose, en reposo, migrando…"
          value={behavior}
          onChange={(e) => setBehavior(e.target.value)}
          className={INPUT}
        />
      </label>

      {/* Fotos: solo al crear. El input real está oculto pero sigue siendo accesible con teclado */}
      {mode === "create" && (
        <div className="flex flex-col gap-2">
          <span className={LABEL}>
            Fotos <span className="font-normal text-muted">(opcional)</span>
          </span>
          <label className="flex min-h-[96px] cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border-[1.5px] border-dashed border-ink px-3 text-ink focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-alert">
            <CameraIcon />
            <span className="text-sm font-semibold">Agregar fotos</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              onChange={(e) => setPhotos(Array.from(e.target.files ?? []))}
              className="sr-only"
            />
          </label>
          <span className="text-xs text-muted">
            JPEG, PNG o WebP
          </span>
          {photos.length > 0 && (
            <div className="flex gap-2 overflow-x-auto">
              {photos.map((file, i) => (
                <img
                  key={i}
                  src={URL.createObjectURL(file)}
                  alt=""
                  className="h-14 w-14 flex-shrink-0 rounded-lg object-cover"
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Notas */}
      <label className="flex flex-col gap-2">
        <span className={LABEL}>
          Notas <span className="font-normal text-muted">(opcional)</span>
        </span>
        <textarea
          rows={3}
          placeholder="Cuéntanos algo más sobre lo que viste…"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className="w-full resize-none rounded-[10px] border border-faint bg-white px-3.5 py-3 text-[15px] text-ink placeholder:text-faint"
        />
      </label>

      {/* Alerta: casilla dentro de una caja naranja clara */}
      <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-alert bg-alert-tint p-3.5">
        <input
          type="checkbox"
          checked={isAlert}
          onChange={(e) => setIsAlert(e.target.checked)}
          className="mt-0.5 h-5 w-5 flex-shrink-0 accent-alert"
        />
        <span className="flex flex-col gap-0.5">
          <span className="text-[15px] font-semibold text-alert-text">
            Es una alerta
          </span>
          <span className="text-[13px] leading-4 text-alert-text">
            Animal varado, herido o muerto. No te acerques ni lo toques.
          </span>
        </span>
      </label>

      {/* Barra fija abajo con el error y el botón de enviar (en escritorio queda en el flujo normal) */}
      <div className="sticky bottom-0 z-10 -mx-5 border-t border-hairline bg-surface px-5 py-3 lg:static lg:mx-0 lg:border-0 lg:bg-transparent lg:px-0">
        {error && (
          <p
            role="alert"
            className="mb-2 text-sm font-semibold text-alert-text"
          >
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={submitting}
          aria-busy={submitting}
          className="inline-flex h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-ink text-base font-semibold text-surface disabled:opacity-70"
        >
          {submitting ? (
            <>
              <Spinner />
              {mode === "create" ? "Publicando…" : "Guardando…"}
            </>
          ) : mode === "create" ? (
            "Publicar avistamiento"
          ) : (
            "Guardar cambios"
          )}
        </button>
      </div>
    </form>
  );
}

function CameraIcon() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="3" y="7" width="18" height="13" rx="2" />
      <path d="M8 7 L9.5 4.5 L14.5 4.5 L16 7" />
      <circle cx="12" cy="13.5" r="3.2" />
    </svg>
  );
}

"use client";

import { useEffect, useRef, useState, type SubmitEvent } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { SpeciesAutocomplete } from "@/components/SpeciesAutocomplete";
import { Spinner } from "@/components/Spinner";
import { shrinkImage } from "@/lib/image";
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
// Cada foto guarda el archivo y su vista previa (se libera al quitarla o al publicar)
type PhotoItem = { file: File; url: string };
// Máximo de fotos por avistamiento
const MAX_PHOTOS = 3;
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
  const [photos, setPhotos] = useState<PhotoItem[]>([]);
  // Dos selectores de archivo ocultos: uno abre la cámara, otro la galería
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);
  // Copia siempre al día de las fotos, para liberarlas al salir del formulario
  const photosRef = useRef<PhotoItem[]>([]);
  // Al salir del formulario (publicado o no) se liberan las vistas previas que sigan abiertas
  useEffect(() => {
    return () => {
      photosRef.current.forEach((p) => URL.revokeObjectURL(p.url));
    };
  }, []);
  useEffect(() => {
    photosRef.current = photos;
  }, [photos]);

  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  // Mientras se achican las fotos, el botón de publicar espera para no dejarlas fuera
  const [processingPhotos, setProcessingPhotos] = useState(false);
  // Mensaje cuando se eligen más fotos de las que caben
  const [photoNotice, setPhotoNotice] = useState<string | null>(null);

  function useMyLocation() {
    navigator.geolocation.getCurrentPosition(
      (pos) =>
        setPosition({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => setError("No se pudo acceder a tu ubicación."),
    );
  }

  // Suma las fotos elegidas a las que ya hay (la cámara entrega una por vez)
  async function addPhotos(files: FileList | null) {
    if (!files || files.length === 0) return;
    // Copia de la lista ANTES del primer await: el input se vacía justo después
    const selected = Array.from(files);
    // Solo se toman las fotos que caben hasta el máximo
    const free = MAX_PHOTOS - photos.length;
    if (free <= 0) return;
    const accepted = selected.slice(0, free);
    setPhotoNotice(
      selected.length > free
        ? `El máximo es de ${MAX_PHOTOS} fotos por avistamiento. Las demás no se agregaron.`
        : null,
    );
    setProcessingPhotos(true);
    const added: PhotoItem[] = [];
    for (const original of accepted) {
      const file = await shrinkImage(original);
      added.push({ file, url: URL.createObjectURL(file) });
    }
    setPhotos((prev) => [...prev, ...added]);
    setProcessingPhotos(false);
  }

  function removePhoto(index: number) {
    setPhotoNotice(null);
    URL.revokeObjectURL(photos[index].url);
    setPhotos(photos.filter((_, i) => i !== index));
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

    let res: Response;
    try {
      res = await fetch(url, {
        method: mode === "create" ? "POST" : "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
      });
    } catch {
      // Sin conexión con el servidor: se desbloquea la pantalla y se avisa
      setSubmitting(false);
      setError(
        "No se pudo conectar con el servidor. Revisa tu internet e intenta de nuevo.",
      );
      return;
    }

    if (!res.ok) {
      setSubmitting(false);
      setError("No se pudo guardar la observación. Intenta de nuevo.");
      return;
    }

    const saved = await res.json();

    if (mode === "create") {
      let failedPhotos = 0; // fotos que no se pudieron subir
      for (const photo of photos) {
        const formData = new FormData();
        formData.append("file", photo.file);
        try {
          const photoRes = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/api/observations/${saved.id}/media`,
            {
              method: "POST",
              headers: { Authorization: `Bearer ${token}` },
              body: formData,
            },
          );
          if (!photoRes.ok) failedPhotos++; // el servidor la rechazó
        } catch {
          failedPhotos++; // falló la conexión
        }
      }
      photos.forEach((p) => URL.revokeObjectURL(p.url)); // libera las vistas previas
      // Si alguna foto falló, se lleva al detalle para avisar; si no, al feed
      router.push(
        failedPhotos > 0
          ? `/observaciones/${saved.id}?fotos_fallidas=${failedPhotos}`
          : "/",
      );
    } else {
      router.push(`/observaciones/${saved.id}`);
    }
    router.refresh();
  }

  return (
    <>
      <form
        onSubmit={handleSubmit}
        inert={submitting}
        className="flex flex-col gap-5"
      >
        {/* Foto: lo primero del formulario, solo al crear */}
        {mode === "create" && (
          <div className="flex flex-col gap-1.5">
            <span className={LABEL}>
              Foto <span className="font-normal text-muted">(opcional)</span>
            </span>

            {/* Selectores reales, ocultos: los botones de abajo los abren */}
            <input
              ref={cameraInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={(e) => {
                addPhotos(e.target.files);
                e.target.value = "";
              }}
              className="hidden"
            />
            <input
              ref={galleryInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              onChange={(e) => {
                addPhotos(e.target.files);
                e.target.value = "";
              }}
              className="hidden"
            />

            {photos.length === 0 ? (
              <button
                type="button"
                onClick={() => cameraInputRef.current?.click()}
                className="flex h-40 flex-col items-center justify-center gap-2.5 rounded-xl bg-ink text-[17px] font-semibold text-surface"
              >
                <CameraIcon size={38} />
                Tomar foto
              </button>
            ) : (
              <div className="flex flex-wrap gap-2">
                {photos.map((photo, i) => (
                  <div
                    key={photo.url}
                    className="relative h-20 w-20 overflow-hidden rounded-[10px] border border-ink"
                  >
                    <img
                      src={photo.url}
                      alt={`Foto ${i + 1}`}
                      className="h-full w-full object-cover"
                    />
                    <button
                      type="button"
                      aria-label={`Quitar foto ${i + 1}`}
                      onClick={() => removePhoto(i)}
                      className="absolute right-0 top-0 flex h-11 w-11 items-start justify-end p-1"
                    >
                      <span className="flex h-[22px] w-[22px] items-center justify-center rounded-full bg-ink text-surface">
                        <XIcon />
                      </span>
                    </button>
                  </div>
                ))}
                {photos.length < MAX_PHOTOS && (
                  <button
                    type="button"
                    aria-label="Tomar otra foto"
                    disabled={processingPhotos}
                    onClick={() => cameraInputRef.current?.click()}
                    className="flex h-20 w-20 flex-col items-center justify-center gap-1 rounded-[10px] border-[1.5px] border-dashed border-ink text-xs font-semibold text-ink"
                  >
                    <CameraIcon size={22} />
                    Otra foto
                  </button>
                )}
              </div>
            )}

            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                disabled={processingPhotos || photos.length >= MAX_PHOTOS}
                onClick={() => galleryInputRef.current?.click()}
                className="min-h-[44px] px-0.5 text-sm font-semibold text-ink underline"
              >
                o elegir de la galería
              </button>
              {processingPhotos ? (
                <span className="flex items-center gap-1.5 text-[13px] text-muted">
                  <Spinner size={14} />
                  Preparando foto…
                </span>
              ) : (
                <span className="text-[13px] text-muted">
                  Hasta {MAX_PHOTOS} fotos. JPEG, PNG o WebP
                </span>
              )}
            </div>
            {photoNotice && (
              <p
                role="status"
                className="text-[13px] font-semibold text-alert-text"
              >
                {photoNotice}
              </p>
            )}
          </div>
        )}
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
            disabled={submitting || processingPhotos}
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
      {/* Mientras se publica: capa oscura que tapa todo y bloquea toques */}
      {submitting && (
        <div
          role="status"
          aria-live="polite"
          className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-3 bg-ink/75 px-6 text-center text-surface"
        >
          <Spinner size={36} />
          <p className="text-base font-semibold">
            {mode === "create"
              ? "Publicando tu avistamiento…"
              : "Guardando cambios…"}
          </p>
          {mode === "create" && photos.length > 0 && (
            <p className="text-sm">
              Subiendo las fotos. No cierres esta pantalla.
            </p>
          )}
        </div>
      )}
    </>
  );
}

function CameraIcon({ size = 22 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="7" width="18" height="13" rx="2" />
      <path d="M8 7 L9.5 4.5 L14.5 4.5 L16 7" />
      <circle cx="12" cy="13.5" r="3.2" />
    </svg>
  );
}

function XIcon() {
  return (
    <svg
      width="11"
      height="11"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={3}
      strokeLinecap="round"
      aria-hidden="true"
    >
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

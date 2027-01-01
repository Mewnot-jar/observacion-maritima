"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { CategoryIcon } from "@/components/CategoryIcon";
import { CheckIcon, ClockIcon, PinIcon } from "@/components/Icons";
import { SightingSymbol } from "@/components/SightingSymbol";
import { AlertSwitch } from "@/components/details/AlertSwitch";
import { AnswerSheet } from "@/components/details/AnswerSheet";
import { DetailRow } from "@/components/details/DetailRow";
import { PlaceForm } from "@/components/details/PlaceForm";
import { SpeciesSheet } from "@/components/details/SpeciesSheet";
import { useAuth } from "@/lib/auth-context";
import type { Observation } from "@/lib/api";
import { timeAgo } from "@/lib/format";
import {
  CATEGORY_LABELS,
  CONFIDENCE_HINTS,
  CONFIDENCE_LABELS,
  COUNT_LABELS,
} from "@/lib/labels";
import { toDatetimeLocal, type LatLng } from "@/lib/observation-draft";
import {
  patchObservation,
  type ObservationChanges,
} from "@/lib/observation-patch";
import { getKind } from "@/lib/sighting";
import type { Species } from "@/lib/species";

type SheetName =
  | "species"
  | "count"
  | "confidence"
  | "notes"
  | "category"
  | "place"
  | "when"
  | null;

// Valores de "?abrir=" en la dirección -> hoja que se abre al entrar a la ficha
const SHEET_FROM_URL = new Map<string, SheetName>([
  ["especie", "species"],
  ["cantidad", "count"],
  ["notas", "notes"],
]);

// Estado del guardado, que se muestra bajo las filas
type Status =
  | { kind: "idle" }
  | { kind: "saving" }
  | { kind: "saved"; note?: string }
  | { kind: "error"; retry: () => void };

// Ficha de detalles del avistamiento (opción H). Cada respuesta se guarda al elegirla.
export function ObservationDetails({
  observation,
  openSheet,
}: {
  observation: Observation;
  openSheet?: string; // valor de "?abrir=": abre esa hoja al entrar
}) {
  const { session } = useAuth();
  const [obs, setObs] = useState(observation);
  const [sheet, setSheet] = useState<SheetName>(
    SHEET_FROM_URL.get(openSheet ?? "") ?? null,
  );
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  const closeSheet = () => setSheet(null);

  // Guarda un cambio. "shown" es lo que se ve al tiro en pantalla; si el servidor
  // lo rechaza, se deshace y aparece "Reintentar".
  async function save(
    changes: ObservationChanges,
    shown: Partial<Observation>,
    note?: string,
  ) {
    const token = session?.access_token;
    if (!token) {
      setStatus({ kind: "error", retry: () => save(changes, shown, note) });
      return;
    }

    // Valores de antes de los campos que cambian, por si hay que deshacer
    const before = Object.fromEntries(
      Object.keys(shown).map((key) => [key, obs[key as keyof Observation]]),
    ) as Partial<Observation>;

    setObs((prev) => ({ ...prev, ...shown }));
    setStatus({ kind: "saving" });
    try {
      const saved = await patchObservation(observation.id, changes, token);
      // El PATCH no devuelve el nombre de quien reporta: se conserva el que ya teníamos
      setObs((prev) => ({
        ...prev,
        ...saved,
        reporter_name: prev.reporter_name,
      }));
      setStatus({ kind: "saved", note });
    } catch {
      setObs((prev) => ({ ...prev, ...before }));
      setStatus({ kind: "error", retry: () => save(changes, shown, note) });
    }
  }

  function chooseSpecies(species: Species | null) {
    if (!species) {
      save(
        { species_id: null },
        {
          species_id: null,
          species_common_name: null,
          species_scientific_name: null,
        },
      );
      return;
    }
    const changes: ObservationChanges = { species_id: species.id };
    const shown: Partial<Observation> = {
      species_id: species.id,
      species_common_name: species.common_name,
      species_scientific_name: species.scientific_name,
    };
    let note: string | undefined;
    // Si la especie es de otra categoría, el avistamiento pasa a esa categoría
    if (species.category !== obs.category) {
      changes.category = species.category;
      shown.category = species.category;
      note = `Cambiamos la categoría a ${CATEGORY_LABELS[species.category] ?? species.category}.`;
    }
    save(changes, shown, note);
  }

  function chooseCount(value: string | null) {
    save({ individual_count: value }, { individual_count: value });
    closeSheet();
  }

  function chooseConfidence(value: string) {
    save({ confidence_level: value }, { confidence_level: value });
    closeSheet();
  }

  function saveNotes(behavior: string, notes: string) {
    const values = { behavior: behavior || null, notes: notes || null };
    save(values, values);
    closeSheet();
  }

  // Cambiar la categoría quita la especie: la especie elegida pertenece a una sola categoría
  function chooseCategory(value: string) {
    closeSheet();
    if (value === obs.category) return;
    const changes: ObservationChanges = { category: value };
    const shown: Partial<Observation> = { category: value };
    let note: string | undefined;
    if (obs.species_id) {
      changes.species_id = null;
      shown.species_id = null;
      shown.species_common_name = null;
      shown.species_scientific_name = null;
      note = "Quitamos la especie porque era de otra categoría.";
    }
    save(changes, shown, note);
  }

  function savePlace(position: LatLng, locationName: string) {
    const values = {
      latitude: position.lat,
      longitude: position.lng,
      location_name: locationName || null,
    };
    save(values, values);
    closeSheet();
  }

  function saveWhen(local: string) {
    // Si no cambió, no se guarda (así no se pierden los segundos de la hora original)
    if (local === toDatetimeLocal(new Date(obs.observed_at))) {
      closeSheet();
      return;
    }
    const iso = new Date(local).toISOString();
    save({ observed_at: iso }, { observed_at: iso });
    closeSheet();
  }

  function toggleAlert(next: boolean) {
    save({ is_alert: next }, { is_alert: next });
  }

  // Qué hay respondido

  // Qué hay respondido
  const hasSpecies = obs.species_id !== null;
  const notesText = [obs.behavior, obs.notes].filter(Boolean).join(" · ");
  const answered = [
    hasSpecies,
    obs.individual_count !== null,
    hasSpecies, // "Qué tan seguro": solo tiene sentido con una especie elegida
    notesText !== "",
  ].filter(Boolean).length;

  // La especie elegida hoy, para marcarla en la hoja
  const selectedSpecies: Species | null =
    obs.species_id && obs.species_common_name
      ? {
          id: obs.species_id,
          common_name: obs.species_common_name,
          scientific_name: obs.species_scientific_name,
          category: obs.category ?? "otro",
          aliases: [],
        }
      : null;

  const photoUrl = obs.media[0]?.url ?? null;
  const categoryLabel = obs.category ? CATEGORY_LABELS[obs.category] : null;
  const subtitle = [obs.location_name, categoryLabel]
    .filter(Boolean)
    .join(" · ");
  // "29 dic 2026, 14:05"
  const whenText = new Date(obs.observed_at).toLocaleString("es-CL", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div className="flex flex-1 flex-col">
      <div className="flex flex-1 flex-col gap-4 px-5 pb-6 pt-3 lg:px-0">
        {/* Resumen: cómo se ve el avistamiento en el feed */}
        <div className="overflow-hidden rounded-2xl border border-ink bg-white">
          {photoUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={photoUrl}
              alt="Foto del avistamiento"
              className="h-[120px] w-full object-cover"
            />
          )}
          <div className="flex items-center gap-3 px-3.5 py-2.5">
            <SightingSymbol kind={getKind(obs)} size={30} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[15px] font-semibold text-ink">
                {obs.species_common_name ?? "Sin identificar"}
              </p>
              {obs.species_scientific_name && (
                <p className="truncate font-latin text-xs italic text-muted">
                  {obs.species_scientific_name}
                </p>
              )}
              {subtitle && (
                <p className="truncate text-[13px] text-muted">{subtitle}</p>
              )}
            </div>
            <span className="flex-shrink-0 text-xs text-muted">
              {timeAgo(obs.observed_at)}
            </span>
          </div>
        </div>

        <section className="flex flex-col">
          <div className="flex items-start justify-between gap-2">
            <div className="flex flex-col gap-0.5">
              <h2 className="font-display text-xl font-bold tracking-tight text-ink">
                {answered === 4 ? "Lo que sabes" : "Suma lo que sepas"}
              </h2>
              {answered < 4 && (
                <p className="text-[13px] leading-4 text-muted">
                  Ya está en el feed. Se guarda al elegir.
                </p>
              )}
            </div>
            <span className="flex-shrink-0 rounded-full border border-ink px-2.5 py-1 text-xs font-semibold text-ink">
              {answered} de 4
            </span>
          </div>

          <ul className="mt-2 border-t border-hairline">
            <DetailRow
              title="Especie"
              hint="Si sabes cuál es"
              value={obs.species_common_name}
              onClick={() => setSheet("species")}
            />
            <DetailRow
              title="Cantidad de individuos"
              hint="1, 2-5, 6-20 o más de 20"
              value={
                obs.individual_count
                  ? (COUNT_LABELS[obs.individual_count] ?? obs.individual_count)
                  : null
              }
              onClick={() => setSheet("count")}
            />
            <DetailRow
              title="Qué tan seguro estás"
              hint="Primero elige la especie"
              value={
                hasSpecies
                  ? (CONFIDENCE_LABELS[obs.confidence_level] ??
                    obs.confidence_level)
                  : null
              }
              disabled={!hasSpecies}
              onClick={() => setSheet("confidence")}
            />
            <DetailRow
              title="Comportamiento y notas"
              hint="Qué estaba haciendo el animal"
              value={notesText || null}
              onClick={() => setSheet("notes")}
            />
          </ul>
        </section>

        <section className="flex flex-col">
          <h2 className="font-display text-xl font-bold tracking-tight text-ink">
            Datos del avistamiento
          </h2>

          <ul className="mt-2 border-t border-hairline">
            <DetailRow
              title="Categoría"
              hint=""
              value={categoryLabel ?? "Sin categoría"}
              icon={
                <CategoryIcon category={obs.category ?? "otro"} size={20} />
              }
              onClick={() => setSheet("category")}
            />
            <DetailRow
              title="Lugar"
              hint=""
              value={obs.location_name ?? "Marcado en el mapa"}
              icon={<PinIcon size={20} />}
              onClick={() => setSheet("place")}
            />
            <DetailRow
              title="Fecha y hora"
              hint=""
              value={whenText}
              icon={<ClockIcon size={20} />}
              onClick={() => setSheet("when")}
            />
          </ul>

          <div className="mt-4">
            <AlertSwitch checked={obs.is_alert} onChange={toggleAlert} />
          </div>
        </section>

        {/* Estado del guardado */}
        <div aria-live="polite" className="min-h-5 text-[13px] text-muted">
          {status.kind === "saving" && "Guardando…"}
          {status.kind === "saved" &&
            (status.note ? `Guardado. ${status.note}` : "Guardado")}
          {status.kind === "error" && (
            <span className="text-ink">
              No se pudo guardar.{" "}
              <button
                type="button"
                onClick={status.retry}
                className="font-semibold underline"
              >
                Reintentar
              </button>
            </span>
          )}
        </div>
      </div>

      {/* Botón pegado abajo */}
      <div className="sticky bottom-0 border-t border-hairline bg-surface px-5 pb-5 pt-3 lg:border-0 lg:px-0 lg:pb-8">
        <Link
          href={`/observaciones/${obs.id}`}
          className="flex h-[52px] items-center justify-center rounded-xl bg-ink text-base font-semibold text-surface"
        >
          Listo
        </Link>
      </div>

      <SpeciesSheet
        open={sheet === "species"}
        onClose={closeSheet}
        category={obs.category}
        selected={selectedSpecies}
        onSelect={chooseSpecies}
      />

      <AnswerSheet
        open={sheet === "count"}
        title="Cantidad de individuos"
        onClose={closeSheet}
      >
        <ul>
          {Object.entries(COUNT_LABELS).map(([value, label]) => (
            <li key={value} className="border-b border-hairline">
              <OptionButton
                label={label}
                active={obs.individual_count === value}
                onClick={() => chooseCount(value)}
              />
            </li>
          ))}
        </ul>
        {obs.individual_count !== null && (
          <div className="p-4">
            <button
              type="button"
              onClick={() => chooseCount(null)}
              className="h-12 w-full rounded-[10px] border border-ink text-[15px] font-semibold text-ink"
            >
              Quitar respuesta
            </button>
          </div>
        )}
      </AnswerSheet>

      <AnswerSheet
        open={sheet === "confidence"}
        title="Qué tan seguro estás"
        onClose={closeSheet}
      >
        <ul>
          {Object.entries(CONFIDENCE_LABELS).map(([value, label]) => (
            <li key={value} className="border-b border-hairline">
              <OptionButton
                label={label}
                hint={CONFIDENCE_HINTS[value]}
                active={obs.confidence_level === value}
                onClick={() => chooseConfidence(value)}
              />
            </li>
          ))}
        </ul>
      </AnswerSheet>

      <AnswerSheet
        open={sheet === "notes"}
        title="Comportamiento y notas"
        onClose={closeSheet}
      >
        <NotesForm
          behavior={obs.behavior}
          notes={obs.notes}
          onSave={saveNotes}
        />
      </AnswerSheet>

      <AnswerSheet
        open={sheet === "category"}
        title="Categoría"
        onClose={closeSheet}
      >
        {obs.species_id && (
          <p className="border-b border-hairline px-4 py-3 text-[13px] leading-4 text-muted">
            Si cambias la categoría, se quita la especie elegida.
          </p>
        )}
        <ul>
          {Object.entries(CATEGORY_LABELS).map(([value, label]) => (
            <li key={value} className="border-b border-hairline">
              <OptionButton
                label={label}
                icon={<CategoryIcon category={value} size={22} />}
                active={obs.category === value}
                onClick={() => chooseCategory(value)}
              />
            </li>
          ))}
        </ul>
      </AnswerSheet>

      <AnswerSheet open={sheet === "place"} title="Lugar" onClose={closeSheet}>
        <PlaceForm
          position={{ lat: obs.latitude, lng: obs.longitude }}
          locationName={obs.location_name}
          onSave={savePlace}
        />
      </AnswerSheet>

      <AnswerSheet
        open={sheet === "when"}
        title="Fecha y hora"
        onClose={closeSheet}
      >
        <WhenForm observedAt={obs.observed_at} onSave={saveWhen} />
      </AnswerSheet>
    </div>
  );
}

// Una opción de las hojas de respuesta
function OptionButton({
  label,
  hint,
  icon,
  active,
  onClick,
}: {
  label: string;
  hint?: string;
  icon?: ReactNode;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`flex min-h-[56px] w-full items-center gap-3 px-4 py-2 text-left hover:bg-surface-alt ${
        active ? "bg-surface-alt" : ""
      }`}
    >
      {icon && <span className="flex-shrink-0 text-accent">{icon}</span>}
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="text-[15px] font-semibold text-ink">{label}</span>
        {hint && <span className="text-[13px] text-muted">{hint}</span>}
      </span>
      {active && (
        <span className="flex-shrink-0 text-accent">
          <CheckIcon size={20} />
        </span>
      )}
    </button>
  );
}

// Campos de texto: se guardan juntos al tocar "Guardar"
function NotesForm({
  behavior,
  notes,
  onSave,
}: {
  behavior: string | null;
  notes: string | null;
  onSave: (behavior: string, notes: string) => void;
}) {
  const [behaviorText, setBehaviorText] = useState(behavior ?? "");
  const [notesText, setNotesText] = useState(notes ?? "");

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSave(behaviorText.trim(), notesText.trim());
      }}
      className="flex flex-col gap-4 p-4"
    >
      <label className="flex flex-col gap-2">
        <span className="text-sm font-semibold text-ink">
          Comportamiento{" "}
          <span className="font-normal text-muted">(opcional)</span>
        </span>
        <input
          type="text"
          maxLength={200}
          placeholder="Ej: alimentándose, en reposo, migrando…"
          value={behaviorText}
          onChange={(e) => setBehaviorText(e.target.value)}
          className="h-12 w-full rounded-[10px] border border-faint bg-white px-3.5 text-[15px] text-ink placeholder:text-faint"
        />
      </label>
      <label className="flex flex-col gap-2">
        <span className="text-sm font-semibold text-ink">
          Notas <span className="font-normal text-muted">(opcional)</span>
        </span>
        <textarea
          rows={4}
          maxLength={1000}
          placeholder="Cuéntanos algo más sobre lo que viste…"
          value={notesText}
          onChange={(e) => setNotesText(e.target.value)}
          className="w-full resize-none rounded-[10px] border border-faint bg-white px-3.5 py-3 text-[15px] text-ink placeholder:text-faint"
        />
      </label>
      <button
        type="submit"
        className="h-12 rounded-[10px] bg-ink text-[15px] font-semibold text-surface"
      >
        Guardar
      </button>
    </form>
  );
}

// Fecha y hora: se guarda al tocar "Guardar". No se puede elegir el futuro.
function WhenForm({
  observedAt,
  onSave,
}: {
  observedAt: string;
  onSave: (local: string) => void;
}) {
  const [value, setValue] = useState(() => toDatetimeLocal(new Date(observedAt)));
  // Límite: el momento en que se abre la hoja
  const [max] = useState(() => toDatetimeLocal(new Date()));
  const inFuture = value > max; // ambos son "AAAA-MM-DDTHH:mm": se comparan como texto

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (value && !inFuture) onSave(value);
      }}
      className="flex flex-col gap-4 p-4"
    >
      <label className="flex flex-col gap-2">
        <span className="text-sm font-semibold text-ink">
          Cuándo lo viste
        </span>
        <input
          type="datetime-local"
          max={max}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          className="h-12 w-full rounded-[10px] border border-faint bg-white px-3.5 text-[15px] text-ink"
        />
      </label>
      {inFuture && (
        <p role="status" className="text-[13px] font-semibold text-alert-text">
          La fecha no puede ser futura.
        </p>
      )}
      <button
        type="submit"
        disabled={!value || inFuture}
        className="h-12 rounded-[10px] bg-ink text-[15px] font-semibold text-surface disabled:opacity-50"
      >
        Guardar
      </button>
    </form>
  );
}

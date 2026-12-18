import Link from "next/link";
import { getObservations, type Observation } from "@/lib/api";
import { timeAgo } from "@/lib/format";
import { CATEGORY_LABELS } from "@/lib/labels";
import { ArrowRightIcon } from "@/components/Icons";
import { SightingRow } from "@/components/SightingRow";
import { getKind, statusText, countText } from "@/lib/sighting";
import { MapLoader } from "@/components/MapLoader";
import { FeedSheet } from "@/components/FeedSheet";

export default async function FeedPage() {
  const observations = await getObservations();

  return (
    <div className="lg:flex lg:items-start lg:gap-6 lg:px-6 lg:py-6">
      {/* Móvil: pantalla de alto fijo (encabezado + mapa quietos, lista que se desplaza) */}
      <div className="mx-auto flex h-dvh max-w-md flex-col bg-surface lg:h-auto lg:min-h-screen">
        <header className="flex min-h-[72px] flex-shrink-0 items-center border-b border-hairline px-5 py-3">
          <div className="flex flex-col">
            <h1 className="font-display text-[26px] font-bold leading-[30px] tracking-tight text-ink">
              Avistamientos
            </h1>
            <span className="text-[13px] text-muted">Iquique, Tarapacá</span>
          </div>
        </header>

        {/* Hoja inferior: sube 20 px sobre el mapa, con borde y esquinas redondeadas arriba */}
        <FeedSheet map={<MapLoader observations={observations} preview />}>
          {/* Título de la lista; luego se convierte en pestañas junto a "Cerca de mí" */}
          <h2 className="border-b border-hairline px-5">
            <span className="-mb-px flex min-h-[44px] w-fit items-center border-b-[3px] border-alert text-[15px] font-semibold text-ink">
              Recientes
            </span>
          </h2>

          {/* La lista se desplaza dentro de la hoja; el padding de abajo deja libre la barra de navegación */}
          <main className="flex min-h-0 flex-1 flex-col overflow-y-auto pb-24 lg:overflow-visible lg:pb-6">
            {observations.length === 0 && (
              <p className="py-10 text-center text-sm text-faint">
                Todavía no hay avistamientos reportados.
              </p>
            )}

            {observations.map((obs) => {
              const kind = getKind(obs);
              return (
                <SightingRow
                  key={obs.id}
                  href={`/observaciones/${obs.id}`}
                  kind={kind}
                  name={obs.species_common_name ?? "Sin identificar"}
                  latinName={obs.species_scientific_name ?? undefined}
                  // "lugar · cantidad · estado": se descartan las partes vacías
                  meta={[
                    obs.location_name ?? "Ubicación sin nombre",
                    countText(obs.individual_count),
                    statusText(obs, kind),
                  ].filter((part): part is string => Boolean(part))}
                  when={timeAgo(obs.observed_at)}
                />
              );
            })}
          </main>
        </FeedSheet>
      </div>

      <FeedSidePanel observations={observations} />
    </div>
  );
}
function FeedSidePanel({ observations }: { observations: Observation[] }) {
  const alertCount = observations.filter((o) => o.is_alert).length;
  const speciesCount = new Set(
    observations.map((o) => o.species_common_name).filter(Boolean),
  ).size;

  const categoryCounts = observations.reduce<Record<string, number>>(
    (acc, o) => {
      if (!o.category) return acc;
      acc[o.category] = (acc[o.category] ?? 0) + 1;
      return acc;
    },
    {},
  );

  return (
    <aside className="hidden w-[300px] flex-shrink-0 flex-col gap-6 lg:flex">
      <div className="flex flex-col gap-2.5">
        <h2 className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
          Resumen
        </h2>
        <div className="flex gap-2">
          <StatTile value={observations.length} label="En el feed" />
          <StatTile value={alertCount} label="Alertas" tone="alert" />
          <StatTile value={speciesCount} label="Especies" />
        </div>
      </div>

      {Object.keys(categoryCounts).length > 0 && (
        <div className="flex flex-col gap-2">
          <h2 className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
            Categorías
          </h2>
          <div className="flex flex-col gap-1.5 rounded-xl border border-hairline bg-white p-3.5">
            {Object.entries(categoryCounts).map(([category, count]) => (
              <div
                key={category}
                className="flex items-center justify-between text-sm text-ink"
              >
                <span>{CATEGORY_LABELS[category] ?? category}</span>
                <span className="text-ink-faint">{count}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <Link
        href="/mapa"
        className="flex items-center justify-between rounded-xl border border-hairline bg-white p-4 text-sm font-semibold text-ink"
      >
        Ver mapa completo
        <ArrowRightIcon />
      </Link>
    </aside>
  );
}

function StatTile({
  value,
  label,
  tone = "default",
}: {
  value: number;
  label: string;
  tone?: "default" | "alert";
}) {
  return (
    <div className="flex-1 rounded-xl border border-hairline bg-white p-3">
      <div
        className={`font-serif-display text-xl font-semibold ${tone === "alert" ? "text-alert" : "text-ink"}`}
      >
        {value}
      </div>
      <div className="text-[11px] text-ink-faint">{label}</div>
    </div>
  );
}

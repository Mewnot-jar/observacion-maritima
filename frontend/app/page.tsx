import { getObservations } from "@/lib/api";
import { timeAgo } from "@/lib/format";
import { SightingRow } from "@/components/SightingRow";
import { getKind, statusText, countText } from "@/lib/sighting";
import { MapLoader } from "@/components/MapLoader";
import { FeedSheet } from "@/components/FeedSheet";

export default async function FeedPage() {
  const observations = await getObservations();

  return (
    <div className="lg:flex lg:h-screen lg:min-w-0 lg:flex-1">
      {/* Móvil: pantalla de alto fijo (encabezado + mapa quietos, lista que se desplaza) */}
      <div className="mx-auto flex h-dvh max-w-md flex-col bg-surface lg:mx-0 lg:h-screen lg:w-[400px] lg:max-w-none lg:flex-shrink-0 lg:border-r lg:border-hairline">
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
          <main className="flex min-h-0 flex-1 flex-col overflow-y-auto pb-24 lg:pb-6">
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

      {/* Escritorio: mapa completo (chips, ubicación, tarjeta). En móvil no se muestra */}
      <div className="relative hidden min-w-0 flex-1 lg:block lg:h-screen">
        <MapLoader observations={observations} />
      </div>
    </div>
  );
}

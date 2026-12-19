import Link from "next/link";
import { getObservations, type Observation } from "@/lib/api";
import { timeAgo } from "@/lib/format";
import { MapIcon } from "@/components/Icons";
import { SafetyNotice } from "@/components/SafetyNotice";
import { SightingSymbol } from "@/components/SightingSymbol";
import { StatusTag } from "@/components/StatusTag";

export default async function AlertasPage() {
  const observations = await getObservations();
  // Solo los avistamientos marcados como alerta
  const alerts = observations.filter((o) => o.is_alert);

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col bg-surface pb-24 lg:max-w-3xl lg:pb-10">
      <header className="flex min-h-[72px] flex-col justify-center border-b border-hairline px-5 py-3">
        <h1 className="font-display text-[26px] font-bold leading-[30px] tracking-tight text-ink">
          Alertas
        </h1>
        <span className="text-[13px] text-muted">Animales varados, heridos o muertos</span>
      </header>

      <main className="flex flex-col gap-3 px-5 py-4">
        {/* Sin teléfonos: solo se nombra a la autoridad */}
        <SafetyNotice>
          Si ves un animal varado, no te acerques ni lo toques. Avisa a Sernapesca o a las
          autoridades locales.
        </SafetyNotice>

        {alerts.length === 0 && (
          <p className="py-10 text-center text-sm text-faint">No hay alertas por ahora.</p>
        )}

        {alerts.map((obs) => (
          <AlertCard key={obs.id} obs={obs} />
        ))}
      </main>
    </div>
  );
}

// Tarjeta de una alerta: fondo naranja claro, borde naranja
function AlertCard({ obs }: { obs: Observation }) {
  return (
    <article className="flex flex-col gap-1.5 rounded-xl border border-alert bg-alert-tint p-3.5">
      {/* La parte de arriba lleva al detalle */}
      <Link href={`/observaciones/${obs.id}`} className="flex gap-3.5">
        <SightingSymbol kind="alert" />
        <div className="flex min-w-0 flex-1 flex-col gap-px">
          <div className="flex items-baseline justify-between gap-2">
            <span className="font-display text-[17px] font-bold leading-[22px] text-ink">
              {obs.species_common_name ?? "Sin identificar"}
            </span>
            <span className="whitespace-nowrap text-xs text-alert-text">
              {timeAgo(obs.observed_at)}
            </span>
          </div>
          {obs.species_scientific_name && (
            <span className="font-latin text-[13px] italic text-alert-text">
              {obs.species_scientific_name}
            </span>
          )}
          <div className="mt-1 flex items-center gap-2">
            <StatusTag tone="alert">Varado</StatusTag>
            <span className="text-[13px] text-ink">
              {obs.location_name ?? "Ubicación sin nombre"}
            </span>
          </div>
        </div>
      </Link>

      <Link
        href="/mapa"
        className="flex min-h-[44px] items-center gap-1.5 self-end px-1 text-sm font-semibold text-alert-text"
      >
        <MapIcon />
        Ver en el mapa
      </Link>
    </article>
  );
}
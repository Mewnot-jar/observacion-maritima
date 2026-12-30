import Link from "next/link";
import { notFound } from "next/navigation";
import { getObservation } from "@/lib/api";
import { timeAgo } from "@/lib/format";
import { CATEGORY_LABELS, CONFIDENCE_LABELS } from "@/lib/labels";
import { getKind, statusText } from "@/lib/sighting";
import { WarningIcon } from "@/components/Icons";
import { ModerationPanel } from "@/components/ModerationPanel";
import { StatusTag } from "@/components/StatusTag";
import { PhotoGallery } from "@/components/PhotoGallery";

export default async function ObservationDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ fotos_fallidas?: string }>;
}) {
  const { id } = await params;
  const { fotos_fallidas } = await searchParams;
  // Fotos que no se pudieron subir al publicar (el formulario lo indica en la URL)
  const failedPhotos = Number(fotos_fallidas);
  const showPhotoNotice =
    Number.isInteger(failedPhotos) && failedPhotos > 0 && failedPhotos <= 3;
  const observation = await getObservation(id);

  if (!observation) notFound(); // Next.js muestra su página 404 por defecto

  // Símbolo y estado: mismas reglas que en el feed
  const kind = getKind(observation);
  const status = statusText(observation, kind);
  const tone =
    kind === "alert" ? "alert" : kind === "doubt" ? "doubt" : "verified";
  const categoryLabel = observation.category
    ? CATEGORY_LABELS[observation.category]
    : null;

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col bg-surface pb-24 lg:max-w-4xl lg:pb-10">
      {/* Barra superior: flecha de volver y título centrado */}
      <header className="flex min-h-[56px] items-center border-b border-hairline px-2 lg:mt-5 lg:border-0 lg:px-0">
        <Link
          href="/"
          aria-label="Volver al inicio"
          className="flex h-11 w-11 flex-shrink-0 items-center justify-center text-ink"
        >
          <BackIcon />
        </Link>
        <span className="flex-1 text-center text-[15px] font-semibold text-ink">
          Avistamiento
        </span>
        <span className="w-11 flex-shrink-0" aria-hidden="true" />
      </header>
      {showPhotoNotice && (
        <p
          role="status"
          className="mx-5 mt-4 rounded-xl border border-hairline bg-surface-alt p-3.5 text-sm leading-5 text-ink lg:mx-0"
        >
          Tu avistamiento se publicó, pero{" "}
          {failedPhotos === 1
            ? "1 foto no se pudo subir"
            : `${failedPhotos} fotos no se pudieron subir`}
          . Se aceptan imágenes JPEG, PNG o WebP de hasta 8 MB.
        </p>
      )}
      <div className="lg:flex lg:gap-8">
        {/* Foto (o ícono de la categoría si no hay foto) */}
        {observation.media.length > 0 ? (
          <PhotoGallery
            photos={observation.media}
            alt={observation.species_common_name ?? ""}
          />
        ) : (
          <div className="flex h-[220px] items-center justify-center bg-surface-alt lg:h-[420px] lg:w-[420px] lg:flex-shrink-0 lg:rounded-2xl">
            <CategoryIcon category={observation.category} />
          </div>
        )}

        <div className="flex flex-col gap-5 px-5 pt-5 lg:flex-1 lg:px-0 lg:pt-0">
          {/* Nombre, nombre científico y etiquetas */}
          <div className="flex flex-col gap-1.5">
            <h1 className="font-display text-[28px] font-bold leading-8 tracking-tight text-ink">
              {observation.species_common_name ?? "Sin identificar"}
            </h1>
            {observation.species_scientific_name && (
              <span className="font-latin text-[15px] italic text-muted">
                {observation.species_scientific_name}
              </span>
            )}
            <div className="mt-1 flex flex-wrap gap-1.5">
              {status && <StatusTag tone={tone}>{status}</StatusTag>}
              {categoryLabel && (
                <StatusTag tone="neutral">{categoryLabel}</StatusTag>
              )}
            </div>
          </div>

          {observation.is_alert && (
            <div className="flex items-start gap-2.5 rounded-xl border border-alert bg-alert-tint p-3.5 text-alert-text">
              <span className="flex pt-0.5">
                <WarningIcon size={18} />
              </span>
              <span className="text-sm leading-5">
                Marcado como alerta: posible individuo varado, herido o muerto.
                No te acerques ni lo toques.
              </span>
            </div>
          )}

          {/* Datos en dos columnas */}
          <dl className="grid grid-cols-2 gap-x-4 gap-y-3.5">
            <Fact
              label="Fecha y hora"
              value={new Date(observation.observed_at).toLocaleString("es-CL", {
                dateStyle: "medium",
                timeStyle: "short",
              })}
            />
            <Fact
              label="Lugar"
              value={observation.location_name ?? "Ubicación sin nombre"}
            />
            <Fact
              label="Individuos"
              value={observation.individual_count ?? "—"}
            />
            <Fact
              label="Confianza"
              value={
                CONFIDENCE_LABELS[observation.confidence_level] ??
                observation.confidence_level
              }
            />
            <Fact
              label="Comportamiento"
              value={observation.behavior ?? "No registrado"}
            />
          </dl>

          {observation.notes && (
            <p className="text-[15px] leading-6 text-ink">
              {observation.notes}
            </p>
          )}

          {/* Autor: avatar con inicial, nombre y hace cuánto reportó */}
          {observation.reporter_name && (
            <div className="flex items-center gap-3 border-t border-hairline pt-4">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-ink font-display text-base font-bold text-surface">
                {observation.reporter_name.charAt(0).toUpperCase()}
              </span>
              <div className="flex flex-col">
                <span className="text-[15px] font-semibold text-ink">
                  {observation.reporter_name}
                </span>
                <span className="text-[13px] text-muted">
                  Reportó {timeAgo(observation.observed_at)}
                </span>
              </div>
            </div>
          )}

          <ModerationPanel
            observationId={observation.id}
            initialIsVerified={observation.is_verified}
          />
          <span className="text-xs text-faint">
            {observation.latitude.toFixed(4)},{" "}
            {observation.longitude.toFixed(4)}
          </span>
        </div>
      </div>
    </div>
  );
}

// Un dato con su título (sin tarjeta, como en el diseño)
function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-0.5">
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="text-[15px] font-semibold text-ink">{value}</dd>
    </div>
  );
}

function CategoryIcon({ category }: { category: string | null }) {
  const stroke = "#19344F"; // mismo azul oscuro que --color-ink
  if (category === "ave") {
    return (
      <svg
        width="64"
        height="64"
        viewBox="0 0 24 24"
        fill="none"
        stroke={stroke}
        strokeWidth={1.4}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M2 15 C6 9 9 15 12 10 C15 15 18 9 22 15" />
      </svg>
    );
  }
  if (category === "mamifero_marino") {
    return (
      <svg
        width="64"
        height="64"
        viewBox="0 0 24 24"
        fill="none"
        stroke={stroke}
        strokeWidth={1.4}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="12" cy="15" r="4" />
        <circle cx="7" cy="9" r="1.6" />
        <circle cx="12" cy="6.5" r="1.6" />
        <circle cx="17" cy="9" r="1.6" />
      </svg>
    );
  }
  if (category === "pez") {
    return (
      <svg
        width="64"
        height="64"
        viewBox="0 0 24 24"
        fill="none"
        stroke={stroke}
        strokeWidth={1.4}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M3 12 C6 7 14 7 18 12 C14 17 6 17 3 12 Z" />
        <path d="M18 12 L22 8 L22 16 Z" />
      </svg>
    );
  }
  return (
    <svg
      width="64"
      height="64"
      viewBox="0 0 24 24"
      fill="none"
      stroke={stroke}
      strokeWidth={1.4}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M9.5 9 a2.5 2.5 0 1 1 3.5 2.3 c-1 .5 -1 1.2 -1 2.2" />
      <circle cx="12" cy="17" r="0.6" fill={stroke} stroke="none" />
    </svg>
  );
}

function BackIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="15 18 9 12 15 6" />
    </svg>
  );
}

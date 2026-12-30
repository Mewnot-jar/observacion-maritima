import Link from "next/link";
import { BackIcon } from "@/components/Icons";
import { Skeleton } from "@/components/Skeleton";
import { SlowServerNotice } from "@/components/SlowServerNotice";

// Un dato falso: título pequeño y valor debajo (como Fact en la página real)
function FactSkeleton() {
  return (
    <div className="flex flex-col gap-1.5">
      <Skeleton className="h-3 w-16" />
      <Skeleton className="h-4 w-28" />
    </div>
  );
}

// Copia la estructura de app/observaciones/[id]/page.tsx.
// La barra superior es fija, así que se muestra real y el resto es esqueleto.
export default function Loading() {
  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col bg-surface pb-24 lg:max-w-4xl lg:pb-10">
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
      <SlowServerNotice className="mx-5 mt-4 lg:mx-0" />
      <div role="status" className="lg:flex lg:gap-8">
        <span className="sr-only">Cargando avistamiento…</span>

        {/* Foto */}
        <Skeleton className="h-[220px] w-full rounded-none lg:h-[420px] lg:w-[420px] lg:flex-shrink-0 lg:rounded-2xl" />

        <div className="flex flex-col gap-5 px-5 pt-5 lg:flex-1 lg:px-0 lg:pt-0">
          {/* Nombre, nombre científico y etiquetas */}
          <div className="flex flex-col gap-2">
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
            <div className="mt-1 flex gap-1.5">
              <Skeleton className="h-6 w-20 rounded-full" />
              <Skeleton className="h-6 w-24 rounded-full" />
            </div>
          </div>

          {/* Datos en dos columnas */}
          <div className="grid grid-cols-2 gap-x-4 gap-y-3.5">
            <FactSkeleton />
            <FactSkeleton />
            <FactSkeleton />
            <FactSkeleton />
            <FactSkeleton />
          </div>

          {/* Autor */}
          <div className="flex items-center gap-3 border-t border-hairline pt-4">
            <Skeleton className="h-10 w-10 rounded-full" />
            <div className="flex flex-col gap-1.5">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-3 w-24" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
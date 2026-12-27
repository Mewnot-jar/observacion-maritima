import Link from "next/link";
import { BackIcon } from "@/components/Icons";
import { Skeleton } from "@/components/Skeleton";

// Campo falso: etiqueta arriba y caja debajo
function FieldSkeleton({ boxClass = "h-12" }: { boxClass?: string }) {
  return (
    <div className="flex flex-col gap-2">
      <Skeleton className="h-4 w-28" />
      <Skeleton className={`w-full rounded-[10px] ${boxClass}`} />
    </div>
  );
}

// Fila falsa de chips (categoría, cantidad de individuos)
function ChipsSkeleton({ count }: { count: number }) {
  return (
    <div className="flex flex-col gap-2">
      <Skeleton className="h-4 w-28" />
      <div className="flex flex-wrap gap-2">
        {Array.from({ length: count }).map((_, i) => (
          <Skeleton key={i} className="h-11 w-24 rounded-[10px]" />
        ))}
      </div>
    </div>
  );
}

// Pantalla de formulario mientras se carga la sesión o la observación.
// Copia la estructura de app/nueva/page.tsx y de editar/page.tsx.
export function FormPageSkeleton({
  title,
  backHref,
  backLabel,
}: {
  title: string;
  backHref: string;
  backLabel: string;
}) {
  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col bg-surface lg:max-w-xl">
      <header className="flex min-h-[56px] items-center border-b border-hairline px-2 lg:border-0 lg:px-0">
        <Link
          href={backHref}
          aria-label={backLabel}
          className="flex h-11 w-11 flex-shrink-0 items-center justify-center text-ink"
        >
          <BackIcon />
        </Link>
        <h1 className="flex-1 text-center text-[15px] font-semibold text-ink">{title}</h1>
        <span className="w-11 flex-shrink-0" aria-hidden="true" />
      </header>

      <div role="status" className="flex flex-col gap-5 px-5 pt-5 lg:px-0 lg:pb-10">
        <span className="sr-only">Cargando formulario…</span>
        <ChipsSkeleton count={6} />
        <FieldSkeleton />
        <FieldSkeleton boxClass="h-40 rounded-xl lg:h-64" />
        <FieldSkeleton />
        <ChipsSkeleton count={4} />
      </div>
    </div>
  );
}
import { Skeleton } from "@/components/Skeleton";
import { SlowServerNotice } from "@/components/SlowServerNotice";

// Una fila falsa con la misma forma que SightingRow (símbolo + 3 líneas)
function RowSkeleton() {
  return (
    <div className="flex min-h-[72px] gap-3.5 border-b border-hairline px-5 py-3.5">
      <Skeleton className="h-9 w-9 flex-shrink-0 rounded-full" />
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="h-3 w-10" />
        </div>
        <Skeleton className="h-3 w-1/3" />
        <Skeleton className="h-3 w-3/4" />
      </div>
    </div>
  );
}

// Se muestra mientras el feed espera los datos. Copia la estructura de app/page.tsx
// para que no haya saltos cuando llega el contenido real.
export default function Loading() {
  return (
    <div className="lg:flex lg:h-screen lg:min-w-0 lg:flex-1">
      <div className="mx-auto flex h-dvh max-w-md flex-col bg-surface lg:mx-0 lg:h-screen lg:w-[340px] xl:w-[400px] lg:max-w-none lg:flex-shrink-0 lg:border-r lg:border-hairline">
        <header className="flex min-h-[72px] flex-shrink-0 items-center border-b border-hairline px-5 py-3">
          <div className="flex flex-col">
            <h1 className="font-display text-[26px] font-bold leading-[30px] tracking-tight text-ink">
              Avistamientos
            </h1>
            <span className="text-[13px] text-muted">Iquique, Tarapacá</span>
          </div>
        </header>

        {/* Móvil: hueco del mapa; la hoja lo cubre 20 px como en la página real */}
        <Skeleton className="h-[324px] flex-shrink-0 rounded-none lg:hidden" />

        <section className="relative z-10 -mt-5 flex min-h-0 flex-1 flex-col rounded-t-[20px] border-t border-ink bg-surface lg:mt-0 lg:rounded-none lg:border-t-0">
          <h2 className="border-b border-hairline px-5">
            <span className="-mb-px flex min-h-[44px] w-fit items-center border-b-[3px] border-accent text-[15px] font-semibold text-ink">
              Recientes
            </span>
          </h2>

          <main
            role="status"
            className="flex min-h-0 flex-1 flex-col overflow-hidden"
          >
            <span className="sr-only">Cargando avistamientos…</span>
            <SlowServerNotice />
            {Array.from({ length: 7 }).map((_, i) => (
              <RowSkeleton key={i} />
            ))}
          </main>
        </section>
      </div>

      {/* Escritorio: hueco del mapa. En móvil no se muestra */}
      <div className="hidden min-w-0 flex-1 lg:block lg:h-screen">
        <Skeleton className="h-full w-full rounded-none" />
      </div>
    </div>
  );
}
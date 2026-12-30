import { SafetyNotice } from "@/components/SafetyNotice";
import { Skeleton } from "@/components/Skeleton";
import { SlowServerNotice } from "@/components/SlowServerNotice";

// Tarjeta falsa con la misma forma que AlertCard (símbolo, 3 líneas y "Ver en el mapa")
function AlertCardSkeleton() {
  return (
    <div className="flex flex-col gap-1.5 rounded-xl border border-hairline p-3.5">
      <div className="flex gap-3.5">
        <Skeleton className="h-9 w-9 flex-shrink-0 rounded-full" />
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-3 w-10" />
          </div>
          <Skeleton className="h-3 w-1/3" />
          <Skeleton className="mt-1 h-4 w-2/3" />
        </div>
      </div>
      {/* Misma altura mínima (44 px) que el enlace real */}
      <div className="flex min-h-[44px] items-center self-end px-1">
        <Skeleton className="h-4 w-28" />
      </div>
    </div>
  );
}

// Copia la estructura de app/alertas/page.tsx. El encabezado y el aviso de seguridad
// son texto fijo, así que se muestran reales y solo las tarjetas son esqueleto.
export default function Loading() {
  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col bg-surface pb-24 lg:max-w-3xl lg:pb-10">
      <header className="flex min-h-[72px] flex-col justify-center border-b border-hairline px-5 py-3">
        <h1 className="font-display text-[26px] font-bold leading-[30px] tracking-tight text-ink">
          Alertas
        </h1>
        <span className="text-[13px] text-muted">Animales varados, heridos o muertos</span>
      </header>

      <main role="status" className="flex flex-col gap-3 px-5 py-4">
        <span className="sr-only">Cargando alertas…</span>
        <SlowServerNotice className="" />
        <SafetyNotice>
          Si ves un animal varado, no te acerques ni lo toques. Avisa a Sernapesca o a las
          autoridades locales.
        </SafetyNotice>
        <AlertCardSkeleton />
        <AlertCardSkeleton />
        <AlertCardSkeleton />
      </main>
    </div>
  );
}
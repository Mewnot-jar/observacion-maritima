import { Skeleton } from "@/components/Skeleton";

// Fila falsa con la forma de un avistamiento en "Mis avistamientos"
function RowSkeleton() {
  return (
    <div className="flex items-center gap-3.5 border-b border-hairline px-5 py-3">
      <Skeleton className="h-9 w-9 flex-shrink-0 rounded-full" />
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-3 w-2/3" />
        <Skeleton className="h-5 w-20 rounded-full" />
      </div>
    </div>
  );
}

// Copia la estructura de app/perfil/page.tsx
export default function Loading() {
  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col bg-surface pb-24 lg:max-w-3xl lg:pb-10">
      <header className="flex items-center gap-3.5 border-b border-hairline px-5 py-5">
        <Skeleton className="h-14 w-14 flex-shrink-0 rounded-full" />
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-3 w-48" />
        </div>
        <Skeleton className="h-11 w-20 rounded-[10px]" />
      </header>

      <h2 className="px-5 pb-1 pt-4 font-display text-lg font-bold text-ink">
        Mis avistamientos
      </h2>

      <main role="status" className="flex flex-1 flex-col">
        <span className="sr-only">Cargando tu perfil…</span>
        <RowSkeleton />
        <RowSkeleton />
        <RowSkeleton />
        <RowSkeleton />
      </main>
    </div>
  );
}
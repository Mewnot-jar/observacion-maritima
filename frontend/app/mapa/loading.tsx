import { Skeleton } from "@/components/Skeleton";

// Pantalla completa gris con las mismas medidas que app/mapa/page.tsx
export default function Loading() {
  return (
    <div role="status" className="h-screen w-full pb-[72px] lg:pb-0">
      <span className="sr-only">Cargando mapa…</span>
      <Skeleton className="h-full w-full rounded-none" />
    </div>
  );
}
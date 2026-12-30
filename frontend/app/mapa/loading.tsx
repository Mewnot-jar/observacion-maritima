import { Skeleton } from "@/components/Skeleton";
import { SlowServerNotice } from "@/components/SlowServerNotice";
// Pantalla completa gris con las mismas medidas que app/mapa/page.tsx
export default function Loading() {
  return (
    <div role="status" className="h-screen w-full pb-[72px] lg:pb-0">
      <span className="sr-only">Cargando mapa…</span>
      <SlowServerNotice className="absolute inset-x-5 top-5 z-10 mx-auto max-w-md" />
      <Skeleton className="h-full w-full rounded-none" />
    </div>
  );
}
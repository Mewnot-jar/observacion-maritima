import { SightingSymbol } from "@/components/SightingSymbol";

export default function ComponentesPage() {
  return (
    <main className="mx-auto flex max-w-md flex-col gap-8 p-6">
      <h1 className="font-display text-[26px] text-ink">Componentes</h1>

      <section className="flex flex-col gap-3">
        <h2 className="font-display text-[17px] text-ink">Símbolo de avistamiento</h2>
        <div className="flex items-center gap-6">
          <SightingSymbol kind="ok" />
          <SightingSymbol kind="alert" />
          <SightingSymbol kind="doubt" />
        </div>
        {/* mismo símbolo en tamaño de mapa, para comprobar que escala */}
        <div className="flex items-center gap-6">
          <SightingSymbol kind="ok" size={26} />
          <SightingSymbol kind="alert" size={26} />
          <SightingSymbol kind="doubt" size={26} />
        </div>
      </section>
    </main>
  );
}
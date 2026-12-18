import { SightingSymbol } from "@/components/SightingSymbol";
import { StatusTag } from "@/components/StatusTag";

export default function ComponentesPage() {
  return (
    <main className="mx-auto flex max-w-md flex-col gap-8 p-6">
      <h1 className="font-display text-[26px] text-ink">Componentes</h1>

      <section className="flex flex-col gap-3">
        <h2 className="font-display text-[17px] text-ink">
          Símbolo de avistamiento
        </h2>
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
      <section className="flex flex-col gap-3">
        <h2 className="font-display text-[17px] text-ink">
          Etiqueta de estado
        </h2>
        <div className="flex flex-wrap items-center gap-2">
          <StatusTag tone="verified">Verificado</StatusTag>
          <StatusTag tone="alert">Varado</StatusTag>
          <StatusTag tone="alert">Herido</StatusTag>
          <StatusTag tone="doubt">Identificación dudosa</StatusTag>
          <StatusTag tone="neutral">Ave</StatusTag>
          <StatusTag tone="neutral">Oculta por un moderador</StatusTag>
        </div>
      </section>
    </main>
  );
}

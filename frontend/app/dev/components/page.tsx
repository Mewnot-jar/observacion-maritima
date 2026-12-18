import { SightingSymbol } from "@/components/SightingSymbol";
import { StatusTag } from "@/components/StatusTag";
import { SightingRow } from "@/components/SightingRow";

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
      <section className="flex flex-col gap-3">
        <h2 className="font-display text-[17px] text-ink">
          Fila de avistamiento
        </h2>
        <div className="border-t border-hairline">
          <SightingRow
            href="#"
            kind="ok"
            name="Pelícano peruano"
            latinName="Pelecanus thagus"
            meta={["Playa Cavancha", "2–5 individuos", "Verificado"]}
            when="hace 2 h"
          />
          <SightingRow
            href="#"
            kind="alert"
            name="Lobo marino común"
            latinName="Otaria flavescens"
            meta={["Caleta Riquelme", "1 individuo", "Varado"]}
            when="hace 5 h"
          />
          <SightingRow
            href="#"
            kind="doubt"
            name="Chungungo"
            latinName="Lontra felina"
            meta={["Punta Gruesa", "1 individuo", "Identificación dudosa"]}
            when="ayer"
          />
          <SightingRow
            href="#"
            kind="ok"
            name="Pingüino de Humboldt"
            latinName="Spheniscus humboldti"
            meta={["Playa Brava", "12 individuos", "Verificado"]}
            when="ayer"
            selected
          />
        </div>
      </section>
    </main>
  );
}

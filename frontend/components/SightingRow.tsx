import Link from "next/link";
import { SightingSymbol, type SymbolKind } from "@/components/SightingSymbol";

// Fila de un avistamiento en la lista. Toda la fila es un enlace al detalle,
// así la zona táctil es grande (más de 44 px de alto).
export function SightingRow({
  href,
  kind,
  name,
  latinName,
  meta,
  when,
  selected = false,
}: {
  href: string;
  kind: SymbolKind; // "ok" | "alert" | "doubt": decide el símbolo y el fondo
  name: string; // nombre común
  latinName?: string; // nombre científico (opcional)
  meta: string[]; // partes de la línea de datos, ej: ["Playa Brava", "12 individuos", "Verificado"]
  when: string; // "hace 2 h"
  selected?: boolean; // fila activa (se usará en escritorio)
}) {
  const isAlert = kind === "alert";

  // Fondo: naranja claro si es alerta; gris verdoso si está seleccionada
  const background = isAlert ? "bg-alert-tint" : selected ? "bg-surface-alt" : "";

  return (
    <Link
      href={href}
      className={`flex min-h-[72px] gap-3.5 border-b border-hairline px-5 py-3.5 ${background}`}
    >
      <SightingSymbol kind={kind} />

      <div className="flex min-w-0 flex-1 flex-col gap-px">
        {/* nombre a la izquierda, hora a la derecha */}
        <div className="flex items-baseline justify-between gap-2">
          <span className="font-display text-[17px] font-bold leading-[22px] text-ink">
            {name}
          </span>
          <span className={`whitespace-nowrap text-xs ${isAlert ? "text-alert-text" : "text-muted"}`}>
            {when}
          </span>
        </div>

        {/* nombre científico en cursiva */}
        {latinName && (
          <span className={`font-latin text-[13px] italic ${isAlert ? "text-alert-text" : "text-muted"}`}>
            {latinName}
          </span>
        )}

        {/* "lugar · cantidad · estado": en alertas va en negrita y color de alerta */}
        <span className={`text-[13px] ${isAlert ? "font-semibold text-alert-text" : "text-ink"}`}>
          {meta.join(" · ")}
        </span>
      </div>
    </Link>
  );
}
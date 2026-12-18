export type SymbolKind = "ok" | "alert" | "doubt";

export function SightingSymbol({
  kind,
  size = 36,
}: {
  kind: SymbolKind;
  size?: number; // tamaño en píxeles (ancho = alto)
}) {
  return (
    // viewBox fijo de 40x40: el dibujo se escala solo con "size"
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      aria-hidden="true"
      className="flex-shrink-0"
    >
      {kind === "ok" && (
        <>
          {/* anillo fino */}
          <circle cx="20" cy="20" r="17" strokeWidth="1.5" className="fill-none stroke-ink" />
          {/* punto central sólido */}
          <circle cx="20" cy="20" r="9" className="fill-ink" />
        </>
      )}

      {kind === "alert" && (
        <>
          {/* anillo punteado en color de alerta */}
          <circle
            cx="20" cy="20" r="17"
            strokeWidth="1.5" strokeDasharray="3 3"
            className="fill-none stroke-alert"
          />
          {/* disco de alerta */}
          <circle cx="20" cy="20" r="11" className="fill-alert" />
          {/* signo "!" dibujado con formas: barra + punto */}
          <rect x="19.2" y="13.5" width="1.6" height="9" rx="0.8" className="fill-white" />
          <circle cx="20" cy="26.5" r="1.5" className="fill-white" />
        </>
      )}

      {kind === "doubt" && (
        <>
          {/* anillo punteado en tinta */}
          <circle
            cx="20" cy="20" r="17"
            strokeWidth="1.5" strokeDasharray="2 3"
            className="fill-none stroke-ink"
          />
          {/* disco blanco con borde */}
          <circle cx="20" cy="20" r="11" strokeWidth="1.8" className="fill-white stroke-ink" />
          {/* signo "?" */}
          <text
            x="20" y="25"
            textAnchor="middle"
            fontSize="14"
            fontWeight="700"
            fontFamily="Arial, sans-serif"
            className="fill-ink"
          >
            ?
          </text>
        </>
      )}
    </svg>
  );
}
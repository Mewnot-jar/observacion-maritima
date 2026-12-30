// Barra de avance del flujo de nueva observación: un segmento por paso
// y el texto "Paso n de total" debajo.
export function StepBar({ step, total }: { step: number; total: number }) {
  return (
    <div className="flex flex-col gap-2">
      <div
        className="flex gap-1.5"
        role="img"
        aria-label={`Paso ${step} de ${total}`}
      >
        {Array.from({ length: total }).map((_, i) => (
          <span
            key={i}
            // Los pasos ya alcanzados van en verde azulado; los que faltan, en gris suave
            className={`h-[5px] flex-1 rounded-[3px] ${
              i < step ? "bg-accent" : "bg-hairline"
            }`}
          />
        ))}
      </div>
      <span className="text-[13px] text-muted">
        Paso {step} de {total}
      </span>
    </div>
  );
}
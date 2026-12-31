// Barra de avance del flujo de nueva observación: un segmento por paso
// y el texto "Paso n de total" debajo. Con onDark se ve sobre la foto.
export function StepBar({
  step,
  total,
  onDark = false,
}: {
  step: number;
  total: number;
  onDark?: boolean;
}) {
  const reached = onDark ? "bg-white" : "bg-accent";
  const pending = onDark ? "bg-white/35" : "bg-hairline";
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
            className={`h-[5px] flex-1 rounded-[3px] ${i < step ? reached : pending}`}
          />
        ))}
      </div>
      <span className={`text-[13px] ${onDark ? "text-white" : "text-muted"}`}>
        Paso {step} de {total}
      </span>
    </div>
  );
}
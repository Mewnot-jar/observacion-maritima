import { WarningIcon } from "@/components/Icons";

// Recuadro de aviso con ícono de advertencia (alertas y formulario).
export function SafetyNotice({ children }: { children: React.ReactNode }) {
  return (
    <div role="note" className="flex gap-3 rounded-xl border border-ink px-3.5 py-3">
      <span className="flex pt-px text-ink">
        <WarningIcon size={20} />
      </span>
      <p className="text-sm leading-5 text-ink">{children}</p>
    </div>
  );
}
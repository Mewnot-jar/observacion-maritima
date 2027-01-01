import type { ReactNode } from "react";
import { CheckIcon } from "@/components/Icons";

// Una fila de la ficha: título, su respuesta (o una pista si falta) y "Agregar" o "Cambiar".
// En computador la respuesta se abre dentro de la fila (panel) y el botón pasa a "Cerrar".
export function DetailRow({
  title,
  hint,
  value,
  icon,
  disabled = false,
  expanded,
  panel,
  onClick,
}: {
  title: string;
  hint: string; // se muestra mientras no hay respuesta
  value: string | null; // null = sin responder
  icon?: ReactNode; // si se da, reemplaza al check (filas de datos, que siempre tienen valor)
  disabled?: boolean; // la fila depende de otra respuesta
  expanded?: boolean; // solo en computador: la fila está abierta
  panel?: ReactNode; // contenido que se muestra bajo la fila mientras está abierta
  onClick: () => void;
}) {
  const answered = value !== null;
  const action = expanded ? "Cerrar" : answered ? "Cambiar" : "Agregar";
  return (
    <li className="border-b border-hairline">
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        aria-expanded={expanded}
        className="flex min-h-14 w-full items-center gap-3 py-2 text-left disabled:opacity-50"
      >
        {/* Check si ya se respondió; círculo vacío si falta */}
        <span className="flex h-5 w-5 flex-shrink-0 items-center justify-center text-accent">
          {icon ??
            (answered ? (
              <CheckIcon size={18} />
            ) : (
              <span className="h-4 w-4 rounded-full border border-faint" />
            ))}
        </span>
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="text-[15px] font-semibold text-ink">{title}</span>
          <span
            className={`truncate text-[13px] leading-4 ${
              answered ? "text-ink" : "text-muted"
            }`}
          >
            {value ?? hint}
          </span>
        </span>
        {!disabled && (
          <span className="flex-shrink-0 text-sm font-semibold text-ink underline">
            {action}
          </span>
        )}
      </button>
      {expanded && panel && (
        <div className="mb-3 overflow-hidden rounded-xl border border-hairline bg-white">
          {panel}
        </div>
      )}
    </li>
  );
}
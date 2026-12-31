import { CategoryIcon } from "@/components/CategoryIcon";
import { CATEGORY_LABELS } from "@/lib/labels";

// Paso 2: elegir la categoría (seis botones grandes). Es lo único obligatorio.
export function StepCategory({
  value,
  onChange,
}: {
  value: string | null;
  onChange: (category: string) => void;
}) {
  return (
    <div className="flex flex-col gap-3.5">
      <div role="group" aria-label="Categoría" className="grid grid-cols-3 gap-2">
        {Object.entries(CATEGORY_LABELS).map(([key, label]) => {
          const active = value === key;
          return (
            <button
              key={key}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(key)}
              className={`flex h-16 flex-col items-center justify-center gap-1.5 rounded-xl border border-ink px-1 text-[13px] lg:h-[84px] lg:text-sm ${
                active
                  ? "bg-ink font-semibold text-surface"
                  : "bg-transparent font-medium text-ink"
              }`}
            >
              <CategoryIcon category={key} />
              {label}
            </button>
          );
        })}
      </div>
      <p className="text-sm leading-5 text-muted">
        La especie y los detalles los puedes completar después de publicar.
      </p>
    </div>
  );
}
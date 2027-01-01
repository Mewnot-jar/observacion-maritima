"use client";

import { useEffect } from "react";
import { SpeciesPicker } from "@/components/details/SpeciesPicker";
import type { Species } from "@/lib/species";

type Props = {
  open: boolean;
  onClose: () => void;
  // Categoría del avistamiento: el filtro parte con ella seleccionada
  category: string | null;
  // Especie elegida hoy (se marca en la lista)
  selected: Species | null;
  // Recibe la especie elegida, o null si toca "No sé cuál es"
  onSelect: (species: Species | null) => void;
};

// Hoja inferior para elegir la especie en celular (sube desde abajo).
// En computador, la ficha usa SpeciesPicker dentro de la fila.
export function SpeciesSheet(props: Props) {
  // El contenido se monta de nuevo cada vez que se abre: búsqueda y filtro parten limpios
  if (!props.open) return null;
  return <SheetContent {...props} />;
}

function SheetContent({ onClose, category, selected, onSelect }: Props) {
  // Evita que la página de atrás se mueva mientras la hoja está abierta
  useEffect(() => {
    const antes = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = antes;
    };
  }, []);

  // Escape cierra la hoja
  useEffect(() => {
    function alTeclear(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", alTeclear);
    return () => window.removeEventListener("keydown", alTeclear);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      {/* Fondo oscuro: tocarlo cierra la hoja */}
      <button
        type="button"
        aria-label="Cerrar"
        tabIndex={-1}
        onClick={onClose}
        className="absolute inset-0 bg-ink/50"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="species-sheet-title"
        className="relative flex max-h-[85dvh] w-full flex-col rounded-t-[20px] border-t border-ink bg-surface"
      >
        <div className="mx-auto mt-2 h-1 w-10 rounded-full bg-hairline" />

        <div className="flex items-center justify-between px-4 pb-2 pt-2">
          <h2
            id="species-sheet-title"
            className="font-display text-xl font-bold text-ink"
          >
            Especie
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-2 text-[15px] font-medium text-muted"
          >
            Cerrar
          </button>
        </div>

        <SpeciesPicker
          category={category}
          selected={selected}
          onSelect={(species) => {
            onSelect(species);
            onClose();
          }}
        />
      </div>
    </div>
  );
}
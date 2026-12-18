"use client";

import { useRef, useState, type ReactNode } from "react";

// Hoja inferior del Inicio (móvil).
// - "map": el mapa de vista previa, queda fijo detrás.
// - "children": el encabezado "Recientes" y la lista.
export function FeedSheet({ map, children }: { map: ReactNode; children: ReactNode }) {
  const [expanded, setExpanded] = useState(false);
  // Guarda dónde empezó el dedo para saber si fue un deslizamiento
  const startY = useRef<number | null>(null);

  function onPointerDown(e: React.PointerEvent) {
    startY.current = e.clientY;
  }

  function onPointerUp(e: React.PointerEvent) {
    if (startY.current === null) return;
    const dy = e.clientY - startY.current;
    startY.current = null;

    if (dy < -30) setExpanded(true); // deslizó hacia arriba
    else if (dy > 30) setExpanded(false); // deslizó hacia abajo
    else setExpanded((v) => !v); // fue un toque
  }

  return (
    <div className="relative flex min-h-0 flex-1 flex-col">
      {/* Mapa fijo detrás (324px). En escritorio no se muestra aquí. */}
      <div className="absolute inset-x-0 top-0 h-[324px] lg:hidden">{map}</div>

      {/* La hoja: su margen superior es lo que cambia (304px = 324 - 20 de solape) */}
      <section
        className={`relative z-10 flex min-h-0 flex-1 flex-col rounded-t-[20px] border-t border-ink bg-surface transition-[margin-top] duration-300 motion-reduce:transition-none lg:mt-0 lg:rounded-none lg:border-t-0 ${
          expanded ? "mt-0" : "mt-[304px]"
        }`}
      >
        <button
          type="button"
          aria-expanded={expanded}
          aria-label={expanded ? "Mostrar el mapa" : "Ver la lista completa"}
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
          onPointerCancel={() => (startY.current = null)}
          // Con teclado (Enter o Espacio) el clic llega con detail 0
          onClick={(e) => {
            if (e.detail === 0) setExpanded((v) => !v);
          }}
          className="flex h-10 w-full flex-shrink-0 touch-none items-center justify-center lg:hidden"
        >
          <span className="h-1 w-10 rounded-full bg-hairline" />
        </button>

        {children}
      </section>
    </div>
  );
}
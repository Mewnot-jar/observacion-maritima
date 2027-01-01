"use client";

import { useEffect, useState } from "react";
import { CATEGORY_LABELS } from "@/lib/labels";
import { searchSpecies, type Species } from "@/lib/species";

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

// Hoja inferior para elegir la especie (en celular sube desde abajo;
// en computador se muestra como ventana centrada).
export function SpeciesSheet(props: Props) {
  // El contenido se monta de nuevo cada vez que se abre: búsqueda y filtro parten limpios
  if (!props.open) return null;
  return <SheetContent {...props} />;
}

function SheetContent({ onClose, category, selected, onSelect }: Props) {
  const [query, setQuery] = useState("");
  // true = solo la categoría del avistamiento; false = todas
  const [soloCategoria, setSoloCategoria] = useState(category !== null);
  // Sube en 1 cada vez que se toca "Reintentar", para repetir la búsqueda
  const [intento, setIntento] = useState(0);
  // Última respuesta: "especies" es null si la búsqueda falló
  const [respuesta, setRespuesta] = useState<{
    clave: string;
    especies: Species[] | null;
  } | null>(null);

  // Con menos de 2 letras se muestra el listado inicial en vez de buscar
  const texto = query.trim();
  const textoBusqueda = texto.length >= 2 ? texto : "";
  const categoriaBusqueda = soloCategoria ? category : null;
  const clave = `${categoriaBusqueda ?? ""}|${textoBusqueda}|${intento}`;

  // Mientras la respuesta guardada no sea de la búsqueda actual, se está cargando
  const cargando = respuesta?.clave !== clave;
  const especies = respuesta?.especies ?? null;
  const hayError = !cargando && respuesta?.especies === null;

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

  // Busca 300 ms después de la última tecla. El listado inicial sale sin espera.
  // Si cambia la búsqueda antes de que llegue la respuesta, la anterior se cancela.
  useEffect(() => {
    const control = new AbortController();
    const espera = window.setTimeout(
      async () => {
        try {
          const encontradas = await searchSpecies(
            textoBusqueda,
            categoriaBusqueda,
            control.signal,
          );
          setRespuesta({ clave, especies: encontradas });
        } catch {
          if (!control.signal.aborted) setRespuesta({ clave, especies: null });
        }
      },
      textoBusqueda ? 300 : 0,
    );
    return () => {
      window.clearTimeout(espera);
      control.abort();
    };
  }, [textoBusqueda, categoriaBusqueda, clave]);

  function elegir(species: Species | null) {
    onSelect(species);
    onClose();
  }

  // Clases de cada chip de filtro (el activo va relleno, como en los botones de categoría)
  function chipClass(activo: boolean) {
    return `h-11 rounded-full border border-ink px-4 text-sm ${
      activo ? "bg-ink font-semibold text-surface" : "bg-transparent font-medium text-ink"
    }`;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center lg:items-center">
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
        className="relative flex max-h-[85dvh] w-full flex-col rounded-t-[20px] border-t border-ink bg-surface lg:max-w-md lg:rounded-[20px] lg:border"
      >
        <div className="mx-auto mt-2 h-1 w-10 rounded-full bg-hairline lg:hidden" />

        <div className="flex items-center justify-between px-4 pb-2 pt-2">
          <h2 id="species-sheet-title" className="font-display text-xl font-bold text-ink">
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

        <div className="flex flex-col gap-3 px-4 pb-3">
          <input
            type="search"
            aria-label="Buscar especie"
            autoComplete="off"
            enterKeyHint="search"
            placeholder="Buscar por nombre"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="h-12 w-full rounded-[10px] border border-faint bg-white px-3.5 text-[15px] text-ink placeholder:text-faint"
          />

          {/* Filtros: la categoría del avistamiento o todas */}
          {category && (
            <div role="group" aria-label="Filtrar por categoría" className="flex gap-2">
              <button
                type="button"
                aria-pressed={soloCategoria}
                onClick={() => setSoloCategoria(true)}
                className={chipClass(soloCategoria)}
              >
                {CATEGORY_LABELS[category] ?? "Categoría"}
              </button>
              <button
                type="button"
                aria-pressed={!soloCategoria}
                onClick={() => setSoloCategoria(false)}
                className={chipClass(!soloCategoria)}
              >
                Todas
              </button>
            </div>
          )}
        </div>

        {/* Resultados: esta zona es la que se desplaza */}
        <div className="min-h-[160px] flex-1 overflow-y-auto overscroll-contain border-t border-hairline">
          {hayError ? (
            <div className="flex flex-col items-start gap-2 p-4">
              <p className="text-sm text-muted">No se pudo buscar. Revisa tu conexión.</p>
              <button
                type="button"
                onClick={() => setIntento((n) => n + 1)}
                className="h-11 rounded-[10px] border border-ink px-4 text-sm font-medium text-ink"
              >
                Reintentar
              </button>
            </div>
          ) : !especies ? (
            <p role="status" className="p-4 text-sm text-muted">
              Buscando…
            </p>
          ) : especies.length === 0 ? (
            <p className="p-4 text-sm leading-5 text-muted">
              {soloCategoria
                ? `No encontramos «${texto}» en esta categoría. Prueba con «Todas».`
                : `No encontramos «${texto}». Elige «No sé cuál es» y escríbelo en Notas.`}
            </p>
          ) : (
            <ul className={cargando ? "opacity-60" : ""}>
              {especies.map((s) => {
                const activa = selected?.id === s.id;
                return (
                  <li key={s.id} className="border-b border-hairline">
                    <button
                      type="button"
                      aria-pressed={activa}
                      onClick={() => elegir(s)}
                      className={`flex min-h-[56px] w-full items-center gap-3 px-4 py-2 text-left hover:bg-surface-alt ${
                        activa ? "bg-surface-alt" : ""
                      }`}
                    >
                      <span className="flex min-w-0 flex-1 flex-col">
                        <span className="text-[15px] font-semibold text-ink">{s.common_name}</span>
                        {s.scientific_name && (
                          <span className="font-latin text-xs italic text-muted">
                            {s.scientific_name}
                          </span>
                        )}
                      </span>
                      {/* Con "Todas" se indica de qué categoría es cada una */}
                      {!soloCategoria && (
                        <span className="flex-shrink-0 text-xs text-muted">
                          {CATEGORY_LABELS[s.category] ?? ""}
                        </span>
                      )}
                      {activa && (
                        <svg
                          width="20"
                          height="20"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={2}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-label="Elegida"
                          className="flex-shrink-0 text-accent"
                        >
                          <path d="M5 12l5 5 9-10" />
                        </svg>
                      )}
                    </button>
                  </li>
                );
              })}
              {especies.length >= 20 && (
                <li className="p-4 text-sm text-muted">
                  Se muestran las primeras 20. Escribe para buscar.
                </li>
              )}
            </ul>
          )}
        </div>

        <div className="flex flex-col gap-2 border-t border-hairline p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <button
            type="button"
            onClick={() => elegir(null)}
            className="h-12 w-full rounded-[10px] border border-ink text-[15px] font-semibold text-ink"
          >
            No sé cuál es
          </button>
        </div>
      </div>
    </div>
  );
}
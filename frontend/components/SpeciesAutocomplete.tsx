"use client";

import { useEffect, useRef, useState } from "react";

type Species = {
  id: string;
  common_name: string;
  scientific_name: string | null;
  category: string;
};

export function SpeciesAutocomplete({
  value,
  onSelect,
}: {
  value: Species | null;
  onSelect: (species: Species | null) => void;
}) {
  const [query, setQuery] = useState(value?.common_name ?? "");
  const [results, setResults] = useState<Species[]>([]);
  const [open, setOpen] = useState(false);
  const debounceRef = useRef<number | null>(null);

  useEffect(() => {
    if (value && query === value.common_name) return;

    if (debounceRef.current) window.clearTimeout(debounceRef.current);

    debounceRef.current = window.setTimeout(async () => {
      if (query.trim().length < 2) {
        setResults([]);
        return;
      }

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/species?q=${encodeURIComponent(query)}`,
      );
      if (res.ok) {
        setResults(await res.json());
        setOpen(true);
      }
    }, 300);

    return () => {
      if (debounceRef.current) window.clearTimeout(debounceRef.current);
    };
  }, [query, value]);

  return (
    <div className="relative">
      <input
        type="text"
        aria-label="Buscar especie"
        autoComplete="off"
        placeholder="Buscar especie…"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          onSelect(null);
        }}
        onFocus={() => results.length > 0 && setOpen(true)}
        className="h-12 w-full rounded-[10px] border border-faint bg-white px-3.5 text-[15px] text-ink placeholder:text-faint"
      />

      {/* Lista de sugerencias: borde oscuro, cada opción con 44 px de alto mínimo */}
      {open && results.length > 0 && (
        <ul className="absolute z-10 mt-1 w-full overflow-hidden rounded-[10px] border border-ink bg-white">
          {results.map((s) => (
            <li key={s.id} className="border-b border-hairline last:border-b-0">
              <button
                type="button"
                onClick={() => {
                  onSelect(s);
                  setQuery(s.common_name);
                  setOpen(false);
                }}
                className="flex min-h-[44px] w-full flex-col items-start justify-center px-3.5 py-2 text-left hover:bg-surface-alt"
              >
                <span className="text-[15px] font-semibold text-ink">
                  {s.common_name}
                </span>
                {s.scientific_name && (
                  <span className="font-latin text-xs italic text-muted">
                    {s.scientific_name}
                  </span>
                )}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

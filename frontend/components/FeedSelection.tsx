"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

// Guarda qué avistamiento está seleccionado, para que la lista y el mapa lo compartan
type Selection = {
  selectedId: string | null;
  setSelectedId: (id: string | null) => void;
};

const FeedSelectionContext = createContext<Selection | null>(null);

export function FeedSelectionProvider({ children }: { children: ReactNode }) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  return (
    <FeedSelectionContext.Provider value={{ selectedId, setSelectedId }}>
      {children}
    </FeedSelectionContext.Provider>
  );
}

// Devuelve null si no hay proveedor (por ejemplo en /mapa), y el mapa usa su propio estado
export function useFeedSelection() {
  return useContext(FeedSelectionContext);
}
import { useSyncExternalStore } from "react";

// true cuando la pantalla es de computador (mismo corte que `lg:` de Tailwind)
const QUERY = "(min-width: 1024px)";

export function useIsDesktop(): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const media = window.matchMedia(QUERY);
      media.addEventListener("change", onChange);
      return () => media.removeEventListener("change", onChange);
    },
    () => window.matchMedia(QUERY).matches,
    () => false, // en el servidor se asume celular
  );
}
// Dibujo de cada categoría de avistamiento (trazo simple, toma el color del texto)
const PATHS: Record<string, string> = {
  ave: "M2 15 C6 9 9 15 12 10 C15 15 18 9 22 15",
  mamifero_marino:
    "M3 13 C3 9 8 7 12 8.5 C15 9.5 17 11.5 21 8 C21 13 18 16.5 13 17 C8 17.5 3 17 3 13 Z M8 12.5 L8 12.51",
  pez: "M3 12 C6 7 12 7 16 12 C12 17 6 17 3 12 Z M16 12 L21 8 L21 16 Z M7.5 11.5 L7.5 11.51",
  invertebrado:
    "M4 18 C4 11 8 6 12 6 C16 6 20 11 20 18 Z M12 6 L12 18 M8 8 L9 18 M16 8 L15 18",
  alga_flora:
    "M12 21 C9 17 15 14 12 10 C9 6 14 4 12 2 M12 18 C15 16 18 15 19 11 M12 14 C10 12 7 12 6 9",
  otro: "M5 12 a1.2 1.2 0 1 0 2.4 0 a1.2 1.2 0 1 0 -2.4 0 M10.8 12 a1.2 1.2 0 1 0 2.4 0 a1.2 1.2 0 1 0 -2.4 0 M16.6 12 a1.2 1.2 0 1 0 2.4 0 a1.2 1.2 0 1 0 -2.4 0",
};

export function CategoryIcon({
  category,
  size = 26,
}: {
  category: string;
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={PATHS[category] ?? PATHS.otro} />
    </svg>
  );
}
// Bloque gris que pulsa mientras llegan los datos.
// Es decorativo: los lectores de pantalla lo ignoran.
export function Skeleton({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded bg-hairline motion-reduce:animate-none ${className}`}
    />
  );
}
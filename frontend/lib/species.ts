// Especies del catálogo y su búsqueda en el backend.
export type Species = {
  id: string;
  common_name: string;
  scientific_name: string | null;
  category: string;
  // Otros nombres por los que también se encuentra (p. ej. "lobo de mar")
  aliases: string[];
};

// Busca en el catálogo, sin tildes y también por alias.
// Sin texto devuelve las primeras del listado, por orden alfabético.
// Con "category" solo busca dentro de esa categoría.
export async function searchSpecies(
  text: string,
  category: string | null,
  signal?: AbortSignal,
): Promise<Species[]> {
  const params = new URLSearchParams();
  if (text) params.set("q", text);
  if (category) params.set("category", category);

  const res = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/api/species?${params.toString()}`,
    { signal },
  );
  if (!res.ok) throw new Error(`Error al buscar especies: ${res.status}`);
  return res.json();
}
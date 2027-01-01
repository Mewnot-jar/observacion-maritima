import type { Observation } from "@/lib/api";

// Campos que la ficha guarda, de a uno (el backend acepta cambios parciales)
export type ObservationChanges = {
  species_id?: string | null;
  category?: string;
  individual_count?: string | null;
  confidence_level?: string;
  behavior?: string | null;
  notes?: string | null;
  is_alert?: boolean;
  observed_at?: string; // fecha y hora en formato ISO
  latitude?: number;
  longitude?: number;
  location_name?: string | null;
};

// Guarda solo los campos indicados y devuelve el avistamiento actualizado
export async function patchObservation(
  id: string,
  changes: ObservationChanges,
  token: string,
): Promise<Observation> {
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/api/observations/${id}`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(changes),
    },
  );
  if (!res.ok) throw new Error(`No se pudo guardar (${res.status})`);
  return res.json();
}
// Borrador de un avistamiento nuevo: lo que se va completando entre pasos.
// Las siguientes etapas le suman categoría, ubicación, hora y alerta.

// Máximo de fotos por avistamiento (el backend usa el mismo límite)
export const MAX_PHOTOS = 3;

export type LatLng = { lat: number; lng: number };

// Punto por defecto (Iquique) cuando no se puede usar la ubicación del dispositivo
export const DEFAULT_POSITION: LatLng = { lat: -20.22, lng: -70.152 };

// De dónde salió la ubicación: del GPS, del mapa (la movió la persona) o la de por defecto
export type LocationSource = "gps" | "manual" | "default";

// Cada foto guarda el archivo y su vista previa (se libera al quitarla o al salir)
export type PhotoItem = { file: File; url: string };

export type Draft = {
  // Se genera una vez por borrador: si el envío se repite, el servidor
  // reconoce la llave y no crea un segundo avistamiento (etapa 5)
  idempotencyKey: string;
  photos: PhotoItem[];
  category: string | null; // ave, mamifero_marino, pez… (obligatoria para publicar)
  position: LatLng | null; // null mientras se busca la ubicación
  locationSource: LocationSource | null; // null = todavía no se ha pedido la ubicación
  locationName: string; // nombre del lugar, opcional
  observedAt: string | null; // null = "ahora" al publicar; si no, "YYYY-MM-DDTHH:mm"
  isAlert: boolean;
};

// UUID v4. crypto.randomUUID solo existe en páginas seguras (HTTPS o localhost);
// el respaldo sirve, por ejemplo, al probar desde el celular por la red local.
export function newIdempotencyKey(): string {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40; // versión 4
  b[8] = (b[8] & 0x3f) | 0x80; // variante estándar
  const h = Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

export function newDraft(): Draft {
  return {
    idempotencyKey: newIdempotencyKey(),
    photos: [],
    category: null,
    position: null,
    locationSource: null,
    locationName: "",
    observedAt: null,
    isAlert: false,
  };
}

// datetime-local necesita "YYYY-MM-DDTHH:mm", sin segundos ni zona horaria
export function toDatetimeLocal(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
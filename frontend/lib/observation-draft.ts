// Borrador de un avistamiento nuevo: lo que se va completando entre pasos.
// Las siguientes etapas le suman categoría, ubicación, hora y alerta.

// Máximo de fotos por avistamiento (el backend usa el mismo límite)
export const MAX_PHOTOS = 3;

// Cada foto guarda el archivo y su vista previa (se libera al quitarla o al salir)
export type PhotoItem = { file: File; url: string };

export type Draft = {
  // Se genera una vez por borrador: si el envío se repite, el servidor
  // reconoce la llave y no crea un segundo avistamiento (etapa 5)
  idempotencyKey: string;
  photos: PhotoItem[];
  category: string | null; // ave, mamifero_marino, pez… (obligatoria para publicar)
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
  return { idempotencyKey: newIdempotencyKey(), photos: [], category: null };
}
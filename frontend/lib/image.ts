// Achica una foto en el navegador antes de subirla:
// lado mayor de 2000 px como máximo, guardada como JPEG (calidad 0.82).
// Una foto de cámara de 10 MB queda en 0.5–1.5 MB y se ve igual en pantalla.
// Si algo falla (formato raro, navegador sin soporte), devuelve el archivo original.
const MAX_SIDE = 2000;
const QUALITY = 0.82;
const SKIP_UNDER_BYTES = 2 * 1024 * 1024; // las fotos livianas no se tocan

export async function shrinkImage(file: File): Promise<File> {
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));

    // Ya es chica en píxeles y en peso: se deja tal cual
    if (scale === 1 && file.size < SKIP_UNDER_BYTES) {
      bitmap.close();
      return file;
    }

    const width = Math.round(bitmap.width * scale);
    const height = Math.round(bitmap.height * scale);
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      bitmap.close();
      return file;
    }
    ctx.drawImage(bitmap, 0, 0, width, height);
    bitmap.close();

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", QUALITY),
    );
    // Si no se ganó nada, se conserva el original
    if (!blob || blob.size >= file.size) return file;

    const baseName = file.name.replace(/\.[^.]+$/, "") || "foto";
    return new File([blob], `${baseName}.jpg`, { type: "image/jpeg" });
  } catch {
    return file;
  }
}
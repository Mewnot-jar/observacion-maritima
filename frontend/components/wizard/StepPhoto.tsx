"use client";

import { useRef, useState } from "react";
import { CameraIcon, CloseIcon, GalleryIcon } from "@/components/Icons";
import { Spinner } from "@/components/Spinner";
import { shrinkImage } from "@/lib/image";
import { MAX_PHOTOS, type PhotoItem } from "@/lib/observation-draft";

// Formatos que acepta el servidor
const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];

// Paso 1: sacar o elegir hasta 3 fotos. La primera será la foto principal.
export function StepPhoto({
  photos,
  setPhotos,
  processing,
  onProcessingChange,
}: {
  photos: PhotoItem[];
  setPhotos: (updater: (prev: PhotoItem[]) => PhotoItem[]) => void;
  processing: boolean; // mientras se achican las fotos, el botón Siguiente espera
  onProcessingChange: (processing: boolean) => void;
}) {
  // Dos selectores de archivo ocultos: uno abre la cámara, otro la galería
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);
  // Mensaje cuando se eligen más fotos de las que caben o de un formato no admitido
  const [notice, setNotice] = useState<string | null>(null);

  // Suma las fotos elegidas a las que ya hay (la cámara entrega una por vez)
  async function addPhotos(selected: File[]) {
    if (selected.length === 0) return;
    const free = MAX_PHOTOS - photos.length;
    if (free <= 0) return;
    const accepted = selected.slice(0, free);
    setNotice(
      selected.length > free
        ? `El máximo es de ${MAX_PHOTOS} fotos por avistamiento. Las demás no se agregaron.`
        : null,
    );
    onProcessingChange(true);
    const added: PhotoItem[] = [];
    for (const original of accepted) {
      const file = await shrinkImage(original);
      added.push({ file, url: URL.createObjectURL(file) });
    }
    setPhotos((prev) => [...prev, ...added]);
    onProcessingChange(false);
  }

  function removePhoto(index: number) {
    setNotice(null);
    URL.revokeObjectURL(photos[index].url);
    setPhotos((prev) => prev.filter((_, i) => i !== index));
  }

  // Arrastrar y soltar (en computador)
  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    if (processing) return;
    const files = Array.from(e.dataTransfer.files);
    const images = files.filter((f) => ACCEPTED_TYPES.includes(f.type));
    addPhotos(images);
    if (images.length < files.length) {
      setNotice("Solo se aceptan fotos JPEG, PNG o WebP.");
    }
  }

  return (
    <div
      className="flex flex-1 flex-col gap-3.5"
      onDragOver={(e) => e.preventDefault()}
      onDrop={handleDrop}
    >
      {/* Selectores reales, ocultos: los botones de abajo los abren */}
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={(e) => {
          addPhotos(Array.from(e.target.files ?? []));
          e.target.value = "";
        }}
        className="hidden"
      />
      <input
        ref={galleryInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        onChange={(e) => {
          addPhotos(Array.from(e.target.files ?? []));
          e.target.value = "";
        }}
        className="hidden"
      />

      {photos.length === 0 ? (
        // Sin fotos: un espacio grande para tocar
        <button
          type="button"
          disabled={processing}
          onClick={() => cameraInputRef.current?.click()}
          className="flex min-h-[280px] flex-1 flex-col items-center justify-center gap-3 rounded-[18px] border-2 border-dashed border-ink bg-surface-alt px-6 text-ink"
        >
          <span className="flex h-[84px] w-[84px] items-center justify-center rounded-full bg-ink text-surface">
            <CameraIcon size={40} />
          </span>
          <span className="text-[19px] font-semibold lg:text-xl">
            <span className="lg:hidden">Toca para sacarle una foto</span>
            <span className="hidden lg:inline">Arrastra una foto aquí o elígela</span>
          </span>
          <span className="text-center text-sm leading-5 text-muted">
            Mantén distancia: no te acerques al animal.
          </span>
        </button>
      ) : (
        <>
          {/* Con fotos: la primera se ve grande */}
          <div className="relative min-h-[280px] flex-1 overflow-hidden rounded-[18px] border border-ink">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={photos[0].url}
              alt="Tu foto principal"
              className="absolute inset-0 h-full w-full object-cover"
            />
          </div>
          {/* Todas las fotos en miniatura, para quitarlas o sumar otra */}
          <div className="flex flex-wrap gap-2">
            {photos.map((photo, i) => (
              <div
                key={photo.url}
                className="relative h-[72px] w-[72px] overflow-hidden rounded-[10px] border border-ink"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={photo.url}
                  alt={`Foto ${i + 1}`}
                  className="h-full w-full object-cover"
                />
                <button
                  type="button"
                  aria-label={`Quitar foto ${i + 1}`}
                  onClick={() => removePhoto(i)}
                  className="absolute right-0 top-0 flex h-11 w-11 items-start justify-end p-1"
                >
                  <span className="flex h-[22px] w-[22px] items-center justify-center rounded-full bg-ink text-surface">
                    <CloseIcon size={11} strokeWidth={3} />
                  </span>
                </button>
              </div>
            ))}
            {photos.length < MAX_PHOTOS && (
              <button
                type="button"
                aria-label="Sacar otra foto"
                disabled={processing}
                onClick={() => cameraInputRef.current?.click()}
                className="flex h-[72px] w-[72px] flex-col items-center justify-center gap-1 rounded-[10px] border-[1.5px] border-dashed border-ink text-xs font-semibold text-ink"
              >
                <CameraIcon size={22} />
                Otra foto
              </button>
            )}
          </div>
        </>
      )}

      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          disabled={processing || photos.length >= MAX_PHOTOS}
          onClick={() => galleryInputRef.current?.click()}
          className="flex h-12 items-center gap-2 rounded-xl border border-ink px-4 text-[15px] font-semibold text-ink disabled:opacity-50"
        >
          <GalleryIcon size={20} />
          <span className="lg:hidden">Elegir de la galería</span>
          <span className="hidden lg:inline">Elegir un archivo</span>
        </button>
        {processing ? (
          <span className="flex items-center gap-1.5 text-[13px] text-muted">
            <Spinner size={14} />
            Preparando foto…
          </span>
        ) : (
          <span className="text-[13px] text-muted">Hasta {MAX_PHOTOS} fotos</span>
        )}
      </div>
      {notice && (
        <p role="status" className="text-[13px] font-semibold text-alert-text">
          {notice}
        </p>
      )}
    </div>
  );
}
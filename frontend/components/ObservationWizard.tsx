"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { CloseIcon } from "@/components/Icons";
import { StepBar } from "@/components/wizard/StepBar";
import { StepPhoto } from "@/components/wizard/StepPhoto";
import { newDraft, type Draft, type PhotoItem } from "@/lib/observation-draft";

const TOTAL_STEPS = 3;

// Flujo de 3 pasos para crear un avistamiento:
// 1 foto, 2 qué es (categoría), 3 dónde y cuándo (y publicar).
export function ObservationWizard() {
  const [step, setStep] = useState(1);
  // Borrador compartido entre pasos (newDraft corre una sola vez: la llave es por borrador)
  const [draft, setDraft] = useState<Draft>(newDraft);
  // Mientras se achican las fotos, el botón del paso 1 espera para no dejarlas fuera
  const [processingPhotos, setProcessingPhotos] = useState(false);

  function setPhotos(updater: (prev: PhotoItem[]) => PhotoItem[]) {
    setDraft((d) => ({ ...d, photos: updater(d.photos) }));
  }

  // Copia siempre al día de las fotos, para liberar sus vistas previas al salir
  const photosRef = useRef<PhotoItem[]>([]);
  useEffect(() => {
    photosRef.current = draft.photos;
  }, [draft.photos]);
  useEffect(() => {
    return () => {
      photosRef.current.forEach((p) => URL.revokeObjectURL(p.url));
    };
  }, []);

  // Al cambiar de paso se vuelve arriba, para no quedar a mitad de la pantalla anterior
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [step]);

  // TEMPORAL: en el paso 3 el botón publicará (etapa 5)
  const nextDisabled =
    (step === 1 && processingPhotos) || step === TOTAL_STEPS;

  return (
    <div className="flex min-h-dvh flex-col bg-surface">
      {/* Barra superior: cerrar y título (en computador va alineada a la izquierda) */}
      <header className="flex min-h-[56px] items-center gap-1 border-b border-hairline px-2 lg:min-h-16 lg:px-6">
        <Link
          href="/"
          aria-label="Cerrar y volver al inicio"
          className="flex h-11 w-11 flex-shrink-0 items-center justify-center text-ink"
        >
          <CloseIcon />
        </Link>
        <h1 className="flex-1 text-center text-[15px] font-semibold text-ink lg:flex-none lg:text-left lg:text-base">
          Nueva observación
        </h1>
        {/* Espacio del mismo ancho que el botón de cerrar, para centrar el título en el celular */}
        <span className="w-11 flex-shrink-0 lg:hidden" aria-hidden="true" />
      </header>

      {/* Contenido: una columna en celular; en computador, 640 px en el paso 1 y 960 px en los demás */}
      <div
        className={`mx-auto flex w-full max-w-md flex-1 flex-col ${
          step === 1 ? "lg:max-w-[640px]" : "lg:max-w-[960px]"
        }`}
      >
        <div className="flex flex-1 flex-col gap-4 px-5 pb-4 pt-4 lg:px-0 lg:pt-7">
          <StepBar step={step} total={TOTAL_STEPS} />

          <h2 className="font-display text-[28px] font-bold leading-8 tracking-tight text-ink">
            {step === 1 && "¿Qué estás viendo?"}
            {step === 2 && "¿Qué es?"}
            {step === 3 && "Dónde y cuándo"}
          </h2>

          {step === 1 && (
            <StepPhoto
              photos={draft.photos}
              setPhotos={setPhotos}
              processing={processingPhotos}
              onProcessingChange={setProcessingPhotos}
            />
          )}
          {/* TEMPORAL: aquí irán los pasos 2 y 3 (etapas 4 y 5) */}
          {step > 1 && (
            <p className="text-sm text-muted">Contenido del paso {step}.</p>
          )}
        </div>

        {/* Botones: quedan pegados abajo mientras el contenido se desplaza */}
        <div className="sticky bottom-0 flex gap-2.5 border-t border-hairline bg-surface px-5 pb-5 pt-3 lg:justify-end lg:border-0 lg:px-0 lg:pb-7">
          {step > 1 && (
            <button
              type="button"
              onClick={() => setStep((s) => s - 1)}
              className="h-[52px] w-[110px] rounded-xl border border-ink text-base font-semibold text-ink lg:w-[120px]"
            >
              Atrás
            </button>
          )}
          <button
            type="button"
            onClick={() => setStep((s) => s + 1)}
            disabled={nextDisabled}
            className="h-[52px] flex-1 rounded-xl bg-ink text-base font-semibold text-surface disabled:opacity-50 lg:w-[200px] lg:flex-none"
          >
            {step === 1 &&
              (draft.photos.length > 0 ? "Siguiente" : "Seguir sin foto")}
            {step === 2 && "Siguiente"}
            {step === 3 && "Publicar avistamiento"}
          </button>
        </div>
      </div>
    </div>
  );
}
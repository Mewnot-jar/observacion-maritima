"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CloseIcon } from "@/components/Icons";
import { Spinner } from "@/components/Spinner";
import { StepBar } from "@/components/wizard/StepBar";
import { StepPhoto } from "@/components/wizard/StepPhoto";
import { StepCategory } from "@/components/wizard/StepCategory";
import { StepWhereWhen } from "@/components/wizard/StepWhereWhen";
import { PhotoHero, PhotoPanel } from "@/components/wizard/PhotoHeader";
import { PublishedScreen } from "@/components/wizard/PublishedScreen";
import { CATEGORY_LABELS } from "@/lib/labels";
import { createClient } from "@/lib/supabase/client";
import { newDraft, type Draft, type PhotoItem } from "@/lib/observation-draft";


const TOTAL_STEPS = 3;

// Flujo de 3 pasos para crear un avistamiento:
// 1 foto, 2 qué es (categoría), 3 dónde y cuándo (y publicar).
export function ObservationWizard() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  // Borrador compartido entre pasos (newDraft corre una sola vez: la llave es por borrador)
  const [draft, setDraft] = useState<Draft>(newDraft);
  // Mientras se achican las fotos, el botón del paso 1 espera para no dejarlas fuera
  const [processingPhotos, setProcessingPhotos] = useState(false);

  // Publicación
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Bloqueo inmediato contra el doble clic (el estado tarda un instante en actualizarse)
  const submittingRef = useRef(false);
  // Fotos que ya se subieron: si hay que reintentar, no se suben otra vez
  const uploadedRef = useRef<Set<string>>(new Set());
  // Cuando se publica sin fallas, guarda el id y se muestra la pantalla de "publicado"
  const [published, setPublished] = useState<{ id: string } | null>(null);

  function setPhotos(updater: (prev: PhotoItem[]) => PhotoItem[]) {
    setDraft((d) => ({ ...d, photos: updater(d.photos) }));
  }

  // Cada paso cambia solo lo suyo. La función es estable para poder usarla dentro de efectos.
  const updateDraft = useCallback((patch: Partial<Draft>) => {
    setDraft((d) => ({ ...d, ...patch }));
  }, []);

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

  // Crea el avistamiento y sube las fotos. Se puede repetir sin riesgo: la llave
  // de idempotencia hace que el servidor devuelva el avistamiento ya creado.
  async function publish() {
    if (submittingRef.current) return; // ya hay un envío en curso
    const { category, position } = draft;
    if (!category || !position) return;

    submittingRef.current = true;
    setSubmitting(true);
    setError(null);

    // Termina el intento con un mensaje y deja volver a intentar
    function fail(message: string) {
      setError(message);
      setSubmitting(false);
      submittingRef.current = false;
    }

    const { data } = await createClient().auth.getSession();
    const token = data.session?.access_token;
    if (!token) return fail("Debes iniciar sesión.");

    const body = {
      category,
      // Sin hora elegida, el avistamiento es de "ahora": el momento de publicar
      observed_at: (draft.observedAt
        ? new Date(draft.observedAt)
        : new Date()
      ).toISOString(),
      latitude: position.lat,
      longitude: position.lng,
      location_name: draft.locationName.trim() || null,
      is_alert: draft.isAlert,
      idempotency_key: draft.idempotencyKey,
    };

    let id: string;
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/observations`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(body),
        },
      );
      if (!res.ok) {
        return fail("No se pudo publicar el avistamiento. Intenta de nuevo.");
      }
      id = (await res.json()).id;
    } catch {
      // Sin conexión con el servidor: se desbloquea la pantalla y se avisa
      return fail(
        "No se pudo conectar con el servidor. Revisa tu internet e intenta de nuevo.",
      );
    }

    // Las fotos se suben una por una; las que ya se subieron en un intento anterior se saltan
    let failedPhotos = 0;
    for (const photo of draft.photos) {
      if (uploadedRef.current.has(photo.url)) continue;
      const formData = new FormData();
      formData.append("file", photo.file);
      try {
        const photoRes = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/observations/${id}/media`,
          {
            method: "POST",
            headers: { Authorization: `Bearer ${token}` },
            body: formData,
          },
        );
        if (photoRes.ok) uploadedRef.current.add(photo.url);
        else failedPhotos++; // el servidor la rechazó
      } catch {
        failedPhotos++; // falló la conexión
      }
    }

    // Si alguna foto falló, se lleva al detalle para avisar.
    // El bloqueo se mantiene hasta salir de la pantalla.
    if (failedPhotos > 0) {
      router.push(`/observaciones/${id}?fotos_fallidas=${failedPhotos}`);
      router.refresh();
      return;
    }

    // Sin fallas: pantalla de "Avistamiento publicado".
    // submittingRef queda en true a propósito: ya no se puede publicar otra vez desde aquí.
    setPublished({ id });
    setSubmitting(false);
  }

  const hasPhoto = draft.photos.length > 0;
  // En los pasos 2 y 3, con foto, la foto hace de encabezado (celular) o de panel (computador)
  const showPhoto = step > 1 && hasPhoto;
  const categoryLabel = draft.category ? CATEGORY_LABELS[draft.category] : null;

  const nextDisabled =
    (step === 1 && processingPhotos) ||
    (step === 2 && !draft.category) || // la categoría es obligatoria
    (step === TOTAL_STEPS && (!draft.position || submitting)); // sin ubicación no se publica
  // Ya publicado: confirmación, con accesos para completar el avistamiento
  if (published) {
    return (
      <PublishedScreen
        observationId={published.id}
        photoUrl={draft.photos[0]?.url ?? null}
        categoryLabel={categoryLabel}
        placeName={draft.locationName.trim()}
        isAlert={draft.isAlert}
        onGoToFeed={() => {
          router.push("/");
          router.refresh(); // para que el feed traiga el avistamiento nuevo
        }}
      />
    );
  }
  return (
    <>
      <div className="flex min-h-dvh flex-col bg-surface" inert={submitting}>
        {/* Barra superior: cerrar y título. En celular, con foto, la reemplaza el encabezado de foto */}
        <header
          className={`${
            showPhoto ? "hidden lg:flex" : "flex"
          } min-h-[56px] items-center gap-1 border-b border-hairline px-2 lg:min-h-16 lg:px-6`}
        >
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

        {showPhoto && (
          <PhotoHero
            photoUrl={draft.photos[0].url}
            step={step}
            total={TOTAL_STEPS}
            chip={step === TOTAL_STEPS ? categoryLabel : null}
            compact={step === TOTAL_STEPS}
            onBack={() => setStep((s) => s - 1)}
            onChangePhoto={() => setStep(1)}
          />
        )}

        {/* Contenido: una columna en celular; en computador, 640 px (sin foto al lado) o 960 px (con foto) */}
        <div
          className={`mx-auto flex w-full max-w-md flex-1 flex-col ${
            showPhoto ? "lg:max-w-[960px]" : "lg:max-w-[640px]"
          }`}
        >
          <div className="flex flex-1 flex-col gap-4 px-5 pb-4 pt-4 lg:px-0 lg:pt-7">
            {/* Con foto en celular, la barra de pasos va dentro del encabezado de foto */}
            <div className={showPhoto ? "hidden lg:block" : ""}>
              <StepBar step={step} total={TOTAL_STEPS} />
            </div>

            <div className="flex flex-1 flex-col gap-4 lg:flex-row lg:gap-10">
              {showPhoto && (
                <PhotoPanel
                  photoUrl={draft.photos[0].url}
                  chip={categoryLabel}
                  onChangePhoto={() => setStep(1)}
                />
              )}

              <div className="flex min-w-0 flex-1 flex-col gap-4">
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
                {step === 2 && (
                  <StepCategory
                    value={draft.category}
                    onChange={(category) =>
                      setDraft((d) => ({ ...d, category }))
                    }
                  />
                )}
                {step === 3 && (
                  <StepWhereWhen draft={draft} update={updateDraft} />
                )}
              </div>
            </div>
          </div>

          {/* Error (si lo hay) y botones: quedan pegados abajo mientras el contenido se desplaza */}
          <div className="sticky bottom-0 flex flex-col gap-2 border-t border-hairline bg-surface px-5 pb-5 pt-3 lg:border-0 lg:px-0 lg:pb-7">
            {error && (
              <p
                role="alert"
                className="text-sm font-semibold text-alert-text lg:text-right"
              >
                {error}
              </p>
            )}
            <div className="flex gap-2.5 lg:justify-end">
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
                onClick={
                  step === TOTAL_STEPS ? publish : () => setStep((s) => s + 1)
                }
                disabled={nextDisabled}
                className="h-[52px] flex-1 rounded-xl bg-ink text-base font-semibold text-surface disabled:opacity-50 lg:w-[200px] lg:flex-none"
              >
                {step === 1 && (hasPhoto ? "Siguiente" : "Seguir sin foto")}
                {step === 2 && "Siguiente"}
                {step === 3 && "Publicar avistamiento"}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Mientras se publica: capa oscura que tapa todo y bloquea toques */}
      {submitting && (
        <div
          role="status"
          aria-live="polite"
          className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-3 bg-ink/75 px-6 text-center text-surface"
        >
          <Spinner size={36} />
          <p className="text-base font-semibold">
            Publicando tu avistamiento…
          </p>
          {draft.photos.length > 0 && (
            <p className="text-sm">
              Subiendo las fotos. No cierres esta pantalla.
            </p>
          )}
        </div>
      )}
    </>
  );
}
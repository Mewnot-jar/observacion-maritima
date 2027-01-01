"use client";

import { useEffect } from "react";
import Link from "next/link";
import { CheckIcon } from "@/components/Icons";
import { SightingSymbol } from "@/components/SightingSymbol";

// Datos que se pueden sumar después de publicar. Cada fila lleva a la ficha con su hoja abierta.
// "open" es el valor de "?abrir=" en la ficha; null = todavía no se puede responder.
const EXTRAS: { title: string; hint: string; open: string | null }[] = [
  { title: "Especie", hint: "Si sabes cuál es", open: "especie" },
  {
    title: "Cantidad de individuos",
    hint: "1, 2-5, 6-20 o más de 20",
    open: "cantidad",
  },
  // Igual que en la ficha: sin especie elegida, esta fila no se puede responder
  { title: "Qué tan seguro estás", hint: "Primero elige la especie", open: null },
  {
    title: "Comportamiento y notas",
    hint: "Qué estaba haciendo el animal",
    open: "notas",
  },
];

// Pantalla que sigue a publicar: confirma y ofrece completar lo que falta
export function PublishedScreen({
  observationId,
  photoUrl,
  categoryLabel,
  placeName,
  isAlert,
  onGoToFeed,
}: {
  observationId: string;
  photoUrl: string | null; // null si se publicó sin foto
  categoryLabel: string | null;
  placeName: string; // vacío si no se escribió
  isAlert: boolean;
  onGoToFeed: () => void;
}) {
  const editHref = `/observaciones/${observationId}/editar`;
  const subtitle = [placeName, categoryLabel].filter(Boolean).join(" · ");

  // Al aparecer, se vuelve arriba (el paso anterior pudo quedar desplazado)
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="flex min-h-dvh flex-col bg-surface">
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col lg:max-w-[640px]">
        <div className="flex flex-1 flex-col gap-5 px-5 pb-4 pt-6 lg:px-0 lg:pt-10">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full bg-accent text-white">
              <CheckIcon size={24} />
            </span>
            <h1 className="font-display text-[28px] font-bold leading-8 tracking-tight text-ink">
              Avistamiento publicado
            </h1>
          </div>

          {/* Cómo quedó el avistamiento en el feed */}
          <div className="overflow-hidden rounded-[18px] border border-ink">
            {photoUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={photoUrl}
                alt="Tu foto"
                className="h-[220px] w-full object-cover lg:h-[280px]"
              />
            )}
            <div className="flex items-center gap-3 px-3.5 py-3">
              <SightingSymbol kind={isAlert ? "alert" : "doubt"} size={36} />
              <div className="min-w-0 flex-1">
                <p className="text-[15px] font-semibold text-ink">
                  Sin identificar
                </p>
                {subtitle && (
                  <p className="truncate text-[13px] text-muted">{subtitle}</p>
                )}
              </div>
              <span className="flex-shrink-0 text-xs text-muted">recién</span>
            </div>
          </div>

          <section className="flex flex-col gap-1">
            <h2 className="font-display text-xl font-bold tracking-tight text-ink">
              Suma lo que sepas
            </h2>
            <p className="text-[13px] leading-4 text-muted">
              Ya está en el feed. Con más datos, ayuda a identificarlo.
            </p>
            <ul className="mt-2 flex flex-col">
              {EXTRAS.map((item) => {
                const text = (
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="text-[15px] font-semibold text-ink">
                      {item.title}
                    </span>
                    <span className="text-[13px] leading-4 text-muted">
                      {item.hint}
                    </span>
                  </span>
                );
                return (
                  <li key={item.title} className="border-b border-hairline">
                    {item.open ? (
                      <Link
                        href={`${editHref}?abrir=${item.open}`}
                        className="flex min-h-14 items-center gap-3 py-2"
                      >
                        {text}
                        <span className="flex-shrink-0 text-sm font-semibold text-ink underline">
                          Agregar
                        </span>
                      </Link>
                    ) : (
                      <div className="flex min-h-14 items-center gap-3 py-2 opacity-50">
                        {text}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        </div>

        {/* Botones pegados abajo */}
        <div className="sticky bottom-0 flex flex-col gap-2.5 border-t border-hairline bg-surface px-5 pb-5 pt-3 lg:border-0 lg:px-0 lg:pb-8">
          <Link
            href={editHref}
            className="flex h-[52px] items-center justify-center rounded-xl bg-ink text-base font-semibold text-surface"
          >
            Completar ahora
          </Link>
          <button
            type="button"
            onClick={onGoToFeed}
            className="h-[52px] rounded-xl border border-ink text-base font-semibold text-ink"
          >
            Ver en el feed
          </button>
        </div>
      </div>
    </div>
  );
}
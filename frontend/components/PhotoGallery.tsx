"use client";

import { useRef, useState } from "react";

type Photo = { id: string; url: string };

// Fotos del avistamiento: se deslizan hacia los lados (en teléfono) o con flechas (en escritorio).
// Con una sola foto se ve igual que antes, sin contador ni flechas.
export function PhotoGallery({ photos, alt }: { photos: Photo[]; alt: string }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const total = photos.length;
  const label = alt || "Foto del avistamiento";

  // Mismo tamaño que la foto única de antes
  const sizeClasses =
    "h-[220px] w-full lg:h-[420px] lg:w-[420px] lg:flex-shrink-0 lg:rounded-2xl";

  if (total === 1) {
    return (
      <img
        src={photos[0].url}
        alt={label}
        className={`${sizeClasses} object-cover`}
      />
    );
  }

  // Calcula qué foto está a la vista según cuánto se deslizó
  function handleScroll() {
    const el = trackRef.current;
    if (!el) return;
    setIndex(Math.round(el.scrollLeft / el.clientWidth));
  }

  function goTo(i: number) {
    const el = trackRef.current;
    if (!el) return;
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    el.scrollTo({
      left: i * el.clientWidth,
      behavior: reduceMotion ? "auto" : "smooth",
    });
  }

  return (
    <div className="relative lg:w-[420px] lg:flex-shrink-0">
      <div
        ref={trackRef}
        onScroll={handleScroll}
        tabIndex={0}
        role="region"
        aria-label="Fotos del avistamiento"
        className="flex h-[220px] snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] lg:h-[420px] lg:rounded-2xl [&::-webkit-scrollbar]:hidden"
      >
        {photos.map((photo, i) => (
          <img
            key={photo.id}
            src={photo.url}
            alt={`${label} (foto ${i + 1} de ${total})`}
            loading={i === 0 ? "eager" : "lazy"}
            className="h-full w-full flex-shrink-0 snap-center object-cover"
          />
        ))}
      </div>

      {/* Contador */}
      <span
        aria-hidden="true"
        className="absolute bottom-3 right-3 rounded-full bg-ink/70 px-2.5 py-1 text-xs font-semibold text-surface"
      >
        {index + 1} / {total}
      </span>

      {/* Flechas: solo en escritorio, donde no se desliza con el dedo */}
      {index > 0 && (
        <button
          type="button"
          aria-label="Foto anterior"
          onClick={() => goTo(index - 1)}
          className="absolute left-2 top-1/2 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-ink/70 text-surface lg:flex"
        >
          <ChevronIcon direction="left" />
        </button>
      )}
      {index < total - 1 && (
        <button
          type="button"
          aria-label="Foto siguiente"
          onClick={() => goTo(index + 1)}
          className="absolute right-2 top-1/2 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-ink/70 text-surface lg:flex"
        >
          <ChevronIcon direction="right" />
        </button>
      )}
    </div>
  );
}

function ChevronIcon({ direction }: { direction: "left" | "right" }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polyline points={direction === "left" ? "15 6 9 12 15 18" : "9 6 15 12 9 18"} />
    </svg>
  );
}
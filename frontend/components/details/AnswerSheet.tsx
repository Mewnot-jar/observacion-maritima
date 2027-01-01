"use client";

import { useEffect, useId, type ReactNode } from "react";

// Hoja inferior para responder una pregunta de la ficha
// (en celular sube desde abajo; en computador es una ventana centrada).
export function AnswerSheet({
  open,
  title,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  // El contenido se monta de nuevo cada vez que se abre: lo escrito parte limpio
  if (!open) return null;
  return (
    <Panel title={title} onClose={onClose}>
      {children}
    </Panel>
  );
}

function Panel({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const titleId = useId();

  // Evita que la página de atrás se mueva mientras la hoja está abierta
  useEffect(() => {
    const antes = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = antes;
    };
  }, []);

  // Escape cierra la hoja
  useEffect(() => {
    function alTeclear(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", alTeclear);
    return () => window.removeEventListener("keydown", alTeclear);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center lg:items-center">
      {/* Fondo oscuro: tocarlo cierra la hoja */}
      <button
        type="button"
        aria-label="Cerrar"
        tabIndex={-1}
        onClick={onClose}
        className="absolute inset-0 bg-ink/50"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative flex max-h-[85dvh] w-full flex-col rounded-t-[20px] border-t border-ink bg-surface pb-[env(safe-area-inset-bottom)] lg:max-w-md lg:rounded-[20px] lg:border lg:pb-0"
      >
        <div className="mx-auto mt-2 h-1 w-10 rounded-full bg-hairline lg:hidden" />

        <div className="flex items-center justify-between px-4 pb-2 pt-2">
          <h2 id={titleId} className="font-display text-xl font-bold text-ink">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-2 text-[15px] font-medium text-muted"
          >
            Cerrar
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain border-t border-hairline">
          {children}
        </div>
      </div>
    </div>
  );
}
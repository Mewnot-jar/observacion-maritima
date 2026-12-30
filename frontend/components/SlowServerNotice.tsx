"use client";

import { useEffect, useState } from "react";

// Aviso que aparece solo si la pantalla sigue cargando pasado un tiempo (por ejemplo,
// cuando el servidor gratuito está despertando). Se usa dentro de los loading.tsx:
// si los datos llegan antes, el esqueleto se desmonta y el aviso nunca se muestra.
export function SlowServerNotice({
  delayMs = 5000,
  className = "mx-5 my-3", // márgenes según dónde se use
}: {
  delayMs?: number;
  className?: string;
}) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(true), delayMs);
    return () => clearTimeout(timer);
  }, [delayMs]);

  if (!visible) return null;

  return (
    <p
      role="status"
      className={`flex-shrink-0 rounded-xl border border-hairline bg-surface-alt p-3.5 text-sm leading-5 text-ink ${className}`}
    >
      Esto está tardando más de lo normal. El servidor puede estar despertando y
      demorar hasta un minuto. No cierres la página.
    </p>
  );
}
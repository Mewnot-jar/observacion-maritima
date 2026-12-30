import L from "leaflet";
import type { SymbolKind } from "@/components/SightingSymbol";

// Solo se importa desde componentes de mapa (cargados sin SSR), porque Leaflet necesita el navegador.

const INK = "#19344F"; // mismo azul oscuro que --color-ink
const ACCENT = "#467F81"; // verde azulado (punto de lo verificado)
const SUN = "#E7A12C"; // amarillo sol (disco de alerta)
const ALERT = "#B06D0F"; // ocre (anillo de alerta)

// Dibuja el símbolo como texto SVG (mismas medidas que SightingSymbol)
function symbolSvg(kind: SymbolKind, size: number, selected: boolean) {
  // Disco blanco translúcido detrás: el símbolo se lee sobre cualquier color de mapa
  const disc = `<circle cx="20" cy="20" r="17" fill="#fff" fill-opacity="0.9"/>`;

  let body: string;
  if (kind === "ok") {
    body =
      `<circle cx="20" cy="20" r="17" fill="none" stroke="${INK}" stroke-width="1.5"/>` +
      `<circle cx="20" cy="20" r="9" fill="${ACCENT}"/>`;
  } else if (kind === "alert") {
    body =
      `<circle cx="20" cy="20" r="17" fill="none" stroke="${ALERT}" stroke-width="1.5" stroke-dasharray="3 3"/>` +
      `<circle cx="20" cy="20" r="11" fill="${SUN}"/>` +
      `<rect x="19.2" y="13.5" width="1.6" height="9" rx="0.8" fill="${INK}"/>` +
      `<circle cx="20" cy="26.5" r="1.5" fill="${INK}"/>`;
  } else {
    body =
      `<circle cx="20" cy="20" r="17" fill="none" stroke="${INK}" stroke-width="1.5" stroke-dasharray="2 3"/>` +
      `<circle cx="20" cy="20" r="11" fill="#fff" stroke="${INK}" stroke-width="1.8"/>` +
      `<text x="20" y="25" text-anchor="middle" font-size="14" font-weight="700" font-family="Arial, sans-serif" fill="${INK}">?</text>`;
  }

  // Si está seleccionado, se agrega un aro exterior más grueso
  const halo = selected
    ? `<circle cx="20" cy="20" r="19" fill="none" stroke="${INK}" stroke-width="2"/>`
    : "";

  return `<svg width="${size}" height="${size}" viewBox="0 0 40 40" aria-hidden="true">${disc}${body}${halo}</svg>`;
}

// Marcador de Leaflet centrado en la coordenada
export function sightingIcon(kind: SymbolKind, selected = false, size = 34) {
  return L.divIcon({
    className: "", // sin la caja blanca por defecto de Leaflet
    html: symbolSvg(kind, size, selected),
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
}
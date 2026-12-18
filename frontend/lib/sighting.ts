import type { Observation } from "@/lib/api";
import type { SymbolKind } from "@/components/SightingSymbol";

// Decide qué símbolo lleva cada avistamiento
export function getKind(obs: Observation): SymbolKind {
  if (obs.is_alert) return "alert"; // varado / alerta
  // dudoso: sin especie identificada o marcado como "No estoy seguro"
  if (!obs.species_common_name || obs.confidence_level === "no_segura") return "doubt";
  return "ok";
}

// Texto de estado ("Verificado", "Varado"...) o null si no corresponde
export function statusText(obs: Observation, kind: SymbolKind): string | null {
  if (kind === "alert") return "Varado";
  if (kind === "doubt") return "Identificación dudosa";
  return obs.is_verified ? "Verificado" : null;
}

// individual_count llega como texto ("1", "2-5"): se agrega la palabra
export function countText(count: string | null): string | null {
  if (!count) return null;
  return count.trim() === "1" ? "1 individuo" : `${count} individuos`;
}
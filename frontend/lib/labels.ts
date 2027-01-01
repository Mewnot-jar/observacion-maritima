export const CATEGORY_LABELS: Record<string, string> = {
  ave: "Ave",
  mamifero_marino: "Mamífero marino",
  pez: "Pez",
  invertebrado: "Invertebrado",
  alga_flora: "Alga / flora",
  otro: "Otro",
};

export const CONFIDENCE_LABELS: Record<string, string> = {
  segura: "Segura",
  bastante_segura: "Bastante segura",
  no_segura: "No estoy seguro",
};

// Cantidad de individuos: valor guardado -> texto para mostrar
export const COUNT_LABELS: Record<string, string> = {
  "1": "1 individuo",
  "2-5": "2-5 individuos",
  "6-20": "6-20 individuos",
  "+20": "Más de 20 individuos",
};

// Ayuda bajo cada nivel de seguridad
export const CONFIDENCE_HINTS: Record<string, string> = {
  segura: "Sé bien cuál es",
  bastante_segura: "Creo que es esta especie",
  no_segura: "Es mi mejor idea",
};
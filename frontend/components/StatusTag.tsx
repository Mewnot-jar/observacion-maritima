import { CheckIcon, QuestionIcon, WarningIcon } from "@/components/Icons";

// Tipos de etiqueta:
//  verified -> borde de tinta + check          ("Verificado")
//  alert    -> relleno naranja + triángulo     ("Varado", "Herido", "Muerto")
//  doubt    -> borde punteado + "?"            ("Identificación dudosa")
//  neutral  -> borde suave, sin ícono          ("Ave", "Usuario", "Oculta por un moderador")
export type TagTone = "verified" | "alert" | "doubt" | "neutral";

// Clases de Tailwind de cada tipo (el color nunca va solo: siempre hay texto)
const TONE_STYLES: Record<TagTone, string> = {
  verified: "border-ink text-ink",
  alert: "border-alert bg-alert text-white",
  doubt: "border-dashed border-ink text-ink",
  neutral: "border-hairline text-muted",
};

export function StatusTag({
  tone,
  children,
}: {
  tone: TagTone;
  children: React.ReactNode; // el texto de la etiqueta
}) {
  return (
    <span
      className={`inline-flex w-fit items-center gap-1 rounded border px-2 py-0.5 text-xs font-semibold ${TONE_STYLES[tone]}`}
    >
      {/* el ícono depende del tipo */}
      {tone === "verified" && <CheckIcon />}
      {tone === "alert" && <WarningIcon />}
      {tone === "doubt" && <QuestionIcon />}
      {children}
    </span>
  );
}
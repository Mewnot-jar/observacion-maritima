import { BackIcon, CameraIcon } from "@/components/Icons";
import { StepBar } from "@/components/wizard/StepBar";

// Etiqueta con la categoría elegida, sobre la foto
function Chip({ label }: { label: string }) {
  return (
    <span className="absolute bottom-3 left-3 rounded-lg bg-surface px-2.5 py-1 text-[13px] font-semibold text-ink">
      {label}
    </span>
  );
}

// Celular: la foto ocupa la parte de arriba (pasos 2 y 3) con la barra de pasos encima.
// En el paso 3 se achica (compact) y el botón de cambiar foto queda solo con el ícono.
export function PhotoHero({
  photoUrl,
  step,
  total,
  chip,
  compact,
  onBack,
  onChangePhoto,
}: {
  photoUrl: string;
  step: number;
  total: number;
  chip: string | null;
  compact: boolean;
  onBack: () => void;
  onChangePhoto: () => void;
}) {
  return (
    <div
      className={`relative flex-shrink-0 overflow-hidden lg:hidden ${
        compact ? "h-[190px]" : "h-[300px]"
      }`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={photoUrl}
        alt="Tu foto"
        className={`absolute inset-0 h-full w-full object-cover ${
          compact ? "object-bottom" : "object-center"
        }`}
      />
      {/* Degradado oscuro arriba: el texto blanco se lee sobre cualquier foto */}
      <div className="absolute inset-x-0 top-0 h-[170px] bg-linear-to-b from-ink/85 via-ink/60 to-transparent" />

      <div className="relative text-white">
        <div className="flex items-center gap-1 px-2 pt-1.5">
          <button
            type="button"
            aria-label="Volver al paso anterior"
            onClick={onBack}
            className="flex h-11 w-11 items-center justify-center"
          >
            <BackIcon />
          </button>
          <h1 className="flex-1 text-center text-[15px] font-semibold">
            Nueva observación
          </h1>
          <span className="w-11" aria-hidden="true" />
        </div>
        <div className="px-5 pt-1">
          <StepBar step={step} total={total} onDark />
        </div>
      </div>

      {chip && <Chip label={chip} />}
      <button
        type="button"
        aria-label="Cambiar foto"
        onClick={onChangePhoto}
        className={`absolute bottom-3 right-3 flex h-11 items-center justify-center gap-2 rounded-[10px] border border-ink bg-surface text-sm font-semibold text-ink ${
          compact ? "w-11" : "px-3.5"
        }`}
      >
        <CameraIcon size={compact ? 20 : 18} />
        {!compact && "Cambiar foto"}
      </button>
    </div>
  );
}

// Computador: la foto queda como panel a la izquierda, junto a lo que se completa
export function PhotoPanel({
  photoUrl,
  chip,
  onChangePhoto,
}: {
  photoUrl: string;
  chip: string | null;
  onChangePhoto: () => void;
}) {
  return (
    <div className="relative hidden h-[520px] w-[440px] flex-shrink-0 overflow-hidden rounded-[18px] border border-ink lg:block">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={photoUrl}
        alt="Tu foto"
        className="absolute inset-0 h-full w-full object-cover"
      />
      {chip && <Chip label={chip} />}
      <button
        type="button"
        onClick={onChangePhoto}
        className="absolute bottom-3 right-3 flex h-11 items-center gap-2 rounded-[10px] border border-ink bg-surface px-3.5 text-sm font-semibold text-ink"
      >
        <CameraIcon size={18} />
        Cambiar foto
      </button>
    </div>
  );
}
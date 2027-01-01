// Interruptor "Es una alerta": toda la fila se puede tocar
export function AlertSwitch({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`flex w-full items-center gap-3 rounded-xl border p-3.5 text-left ${
        checked ? "border-alert bg-alert-tint" : "border-hairline bg-white"
      }`}
    >
      <span className="flex flex-1 flex-col gap-0.5">
        <span
          className={`text-[15px] font-semibold ${
            checked ? "text-alert-text" : "text-ink"
          }`}
        >
          Es una alerta
        </span>
        <span
          className={`text-[13px] leading-4 ${
            checked ? "text-alert-text" : "text-muted"
          }`}
        >
          {checked
            ? "Animal varado, herido o muerto. No te acerques ni lo toques."
            : "Animal varado, herido o muerto."}
        </span>
      </span>
      <span
        aria-hidden="true"
        className={`flex h-8 w-[52px] flex-shrink-0 items-center rounded-2xl border-2 px-[3px] ${
          checked
            ? "justify-end border-ink bg-ink"
            : "justify-start border-faint bg-white"
        }`}
      >
        <span
          className={`h-5 w-5 rounded-full ${checked ? "bg-sun" : "bg-faint"}`}
        />
      </span>
    </button>
  );
}
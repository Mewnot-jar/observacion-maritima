import Image from "next/image";

// Emblema + nombre de la app + ciudad. Lo usan el feed y su pantalla de carga.
export function AppBrand() {
  return (
    <div className="flex items-center gap-3">
      {/* alt vacío: el nombre "Ike-Mar" ya está escrito al lado */}
      <Image
        src="/emblema-ikemar.png"
        alt=""
        width={48}
        height={48}
        priority
        className="flex-shrink-0"
      />
      <div className="flex flex-col">
        <h1 className="font-display text-[26px] font-bold leading-[30px] tracking-tight text-ink">
          Ike-Mar
        </h1>
        <span className="text-[13px] text-muted">Avistamientos · Iquique, Tarapacá</span>
      </div>
    </div>
  );
}
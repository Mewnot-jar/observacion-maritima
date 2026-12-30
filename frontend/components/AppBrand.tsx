import Image from "next/image";

// Encabezado del feed y de su pantalla de carga.
// Móvil: emblema + "Ike-Mar" (no hay menú lateral).
// Escritorio: el menú lateral ya muestra el logo, así que acá va solo "Avistamientos".
export function AppBrand() {
  return (
    <div className="flex items-center gap-3">
      {/* alt vacío: el nombre "Ike-Mar" ya está escrito al lado */}
      <Image
        src="/emblema-ikemar.png"
        alt=""
        width={48}
        height={48}
        quality={100}
        priority
        className="flex-shrink-0 lg:hidden"
      />
      <div className="flex flex-col">
        <h1 className="font-display text-[26px] font-bold leading-[30px] tracking-tight text-ink">
          <span className="lg:hidden">Ike-Mar</span>
          <span className="hidden lg:inline">Avistamientos</span>
        </h1>
        <span className="text-[13px] text-muted">
          <span className="lg:hidden">Avistamientos · </span>
          Iquique, Tarapacá
        </span>
      </div>
    </div>
  );
}
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { PlusIcon } from "@/components/Icons";
import { NAV_ITEMS, isActivePath } from "@/components/nav-items";
import { useAuth } from "@/lib/auth-context";
import { createClient } from "@/lib/supabase/client";
import { useDisplayName } from "@/lib/use-display-name";
import Image from "next/image";

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { session, openLoginModal } = useAuth();

  // Nombre a mostrar: la parte del correo antes de la arroba
  // Nombre a mostrar: el display_name del perfil, o el correo sin la arroba
  const displayName = useDisplayName();
  const email = session?.user?.email ?? null;
  const userName = displayName ?? (email ? email.split("@")[0] : null);

  // Cierra la sesión; el AuthProvider detecta el cambio y actualiza la pantalla
  function handleSignOut() {
    supabase.auth.signOut();
  }
  const supabase = createClient();

  function handleNewObservation() {
    if (session) {
      router.push("/nueva");
    } else {
      openLoginModal();
    }
  }

  return (
    <aside className="hidden w-60 flex-shrink-0 flex-col gap-6 border-r border-hairline bg-surface px-4 py-6 lg:sticky lg:top-0 lg:flex lg:h-screen lg:self-start">
      {/* Emblema, nombre de la app y ciudad */}
      <Link href="/" className="flex items-center gap-3 px-1">
        <Image
          src="/emblema-ikemar.png"
          alt=""
          width={40}
          height={40}
          quality={100}
          className="flex-shrink-0"
        />
        <span className="flex flex-col gap-0.5">
          <span className="font-display text-[22px] font-bold leading-[26px] tracking-tight text-ink">
            Ike-Mar
          </span>
          <span className="text-[13px] text-muted">Iquique, Tarapacá</span>
        </span>
      </Link>

      {/* Secciones: la activa va con fondo oscuro */}
      <nav className="flex flex-col gap-1">
        {NAV_ITEMS.map(({ href, label, icon }) => {
          const active = isActivePath(pathname, href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`flex min-h-[44px] items-center gap-3 rounded-[10px] px-3 text-[15px] ${
                active
                  ? "bg-ink font-semibold text-surface"
                  : "font-medium text-ink"
              }`}
            >
              {icon}
              {label}
            </Link>
          );
        })}
      </nav>

      <button
        onClick={handleNewObservation}
        className="flex h-12 items-center justify-center gap-2 rounded-xl bg-ink text-[15px] font-semibold text-surface"
      >
        <span className="text-sun">
          <PlusIcon />
        </span>
        Reportar avistamiento
      </button>

      <div className="flex-1" />

      {/* Usuario abajo: avatar con inicial, o botón para entrar */}
      {userName ? (
        <div className="flex items-center gap-2.5 px-1">
          <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-ink font-display text-[15px] font-bold text-surface">
            {userName.charAt(0).toUpperCase()}
          </span>
          <span className="min-w-0 flex-1 truncate text-sm font-semibold text-ink">
            {userName}
          </span>
          <button
            onClick={handleSignOut}
            className="flex min-h-[44px] flex-shrink-0 items-center rounded-[10px] px-2 text-sm font-semibold text-ink"
          >
            Salir
          </button>
        </div>
      ) : (
        <button
          onClick={openLoginModal}
          className="flex min-h-[44px] items-center justify-center rounded-[10px] border border-ink text-[15px] font-semibold text-ink"
        >
          Iniciar sesión
        </button>
      )}
    </aside>
  );
}

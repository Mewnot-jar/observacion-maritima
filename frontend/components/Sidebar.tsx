"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { PlusIcon } from "@/components/Icons";
import { NAV_ITEMS, isActivePath } from "@/components/nav-items";
import { useAuth } from "@/lib/auth-context";

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { session, openLoginModal } = useAuth();

  // Nombre a mostrar: la parte del correo antes de la arroba
  const email = session?.user?.email ?? null;
  const userName = email ? email.split("@")[0] : null;

  function handleNewObservation() {
    if (session) {
      router.push("/nueva");
    } else {
      openLoginModal();
    }
  }

  return (
    <aside className="hidden w-60 flex-shrink-0 flex-col gap-6 border-r border-hairline bg-surface px-4 py-6 lg:sticky lg:top-0 lg:flex lg:h-screen lg:self-start">
      {/* Nombre de la app y ciudad */}
      <Link href="/" className="flex flex-col gap-0.5 px-1">
        <span className="font-display text-[22px] font-bold leading-[26px] tracking-tight text-ink">
          Observaciones Marítimas
        </span>
        <span className="text-[13px] text-muted">Iquique, Tarapacá</span>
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
                active ? "bg-ink font-semibold text-surface" : "font-medium text-ink"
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
        <PlusIcon />
        Reportar avistamiento
      </button>

      <div className="flex-1" />

      {/* Usuario abajo: avatar con inicial, o botón para entrar */}
      {userName ? (
        <div className="flex items-center gap-2.5 px-1">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-ink font-display text-[15px] font-bold text-surface">
            {userName.charAt(0).toUpperCase()}
          </span>
          <span className="truncate text-sm font-semibold text-ink">{userName}</span>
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
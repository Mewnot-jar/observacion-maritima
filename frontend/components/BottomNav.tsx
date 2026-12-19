"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { PlusIcon } from "@/components/Icons";
import { NAV_ITEMS, isActivePath } from "@/components/nav-items";
import { useAuth } from "@/lib/auth-context";

// Ítems a cada lado del botón "+" (el ícono va ya como elemento con su tamaño)
// Dos ítems a cada lado del botón "+"
const LEFT_ITEMS = NAV_ITEMS.slice(0, 2);
const RIGHT_ITEMS = NAV_ITEMS.slice(2);

export function BottomNav() {
  const pathname = usePathname();
  const router = useRouter();
  const { session, openLoginModal } = useAuth();

  // "/" solo está activo en la raíz; el resto, en esa ruta y sus subrutas
  function isActive(href: string) {
    return isActivePath(pathname, href);
  }

  // Si hay sesión va al formulario; si no, abre el login
  function handleNewObservation() {
    if (session) {
      router.push("/nueva");
    } else {
      openLoginModal();
    }
  }

  // Un ítem de navegación: ícono arriba, texto abajo, mín. 56 px de alto
  function renderItem(item: {
    href: string;
    label: string;
    icon: React.ReactNode;
  }) {
    const active = isActive(item.href);
    return (
      <Link
        key={item.href}
        href={item.href}
        aria-current={active ? "page" : undefined}
        className={`flex min-h-[56px] flex-col items-center justify-center gap-1 text-xs ${
          active ? "font-semibold text-ink" : "text-muted"
        }`}
      >
        {item.icon}
        <span>{item.label}</span>
      </Link>
    );
  }
  if (pathname === "/nueva" || pathname.endsWith("/editar")) return null;
  return (
    <nav className="fixed inset-x-0 bottom-0 z-10 h-[72px] border-t border-hairline bg-surface lg:hidden">
      {/* 5 columnas iguales: 2 ítems, botón "+", 2 ítems */}
      <div className="mx-auto grid h-full max-w-md grid-cols-5 items-center">
        {LEFT_ITEMS.map(renderItem)}

        <div className="flex justify-center">
          <button
            onClick={handleNewObservation}
            aria-label="Reportar avistamiento"
            className="flex h-[52px] w-[52px] items-center justify-center rounded-[14px] bg-ink text-surface"
          >
            <PlusIcon />
          </button>
        </div>

        {RIGHT_ITEMS.map(renderItem)}
      </div>
    </nav>
  );
}

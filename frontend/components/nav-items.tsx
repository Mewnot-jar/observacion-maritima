import { FeedIcon, MapIcon, UserIcon, WarningIcon } from "@/components/Icons";

// Secciones principales de la app, en el orden en que se muestran.
// Las usan tanto la barra inferior (móvil) como el menú lateral (escritorio).
export const NAV_ITEMS = [
  { href: "/", label: "Inicio", icon: <FeedIcon /> },
  { href: "/mapa", label: "Mapa", icon: <MapIcon /> },
  { href: "/alertas", label: "Alertas", icon: <WarningIcon size={20} /> },
  { href: "/perfil", label: "Perfil", icon: <UserIcon /> },
];

// "/" solo está activo en la raíz; el resto, en esa ruta y sus subrutas
export function isActivePath(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}
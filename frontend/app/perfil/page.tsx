"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/lib/auth-context";
import { useRole } from "@/lib/use-role";
import { createClient } from "@/lib/supabase/client";
import { useDisplayName } from "@/lib/use-display-name";
import type { Observation } from "@/lib/api";
import { getKind, statusText } from "@/lib/sighting";
import { timeAgo } from "@/lib/format";
import { LogoutIcon, MoreIcon } from "@/components/Icons";
import { SightingSymbol } from "@/components/SightingSymbol";
import { StatusTag } from "@/components/StatusTag";
import { Spinner } from "@/components/Spinner";

const supabase = createClient();

export default function PerfilPage() {
  const router = useRouter();
  const { session, loading: authLoading, openLoginModal } = useAuth();
  const displayName = useDisplayName();
  const role = useRole();
  const [observations, setObservations] = useState<Observation[] | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [menuId, setMenuId] = useState<string | null>(null); // fila con el menú "⋮" abierto
  const signingOut = useRef(false); // true cuando la persona pulsó "Salir"
  const [signOutPending, setSignOutPending] = useState(false);

  // Sin sesión: vuelve al inicio. Solo se abre el login si NO fue un cierre voluntario.
  useEffect(() => {
    if (!authLoading && !session) {
      router.replace("/");
      if (!signingOut.current) openLoginModal();
    }
  }, [authLoading, session, router, openLoginModal]);

  // Carga los avistamientos de la persona
  useEffect(() => {
    if (!session) return;
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/observations/mine`, {
      headers: { Authorization: `Bearer ${session.access_token}` },
    })
      .then((res) => (res.ok ? res.json() : []))
      .then(setObservations);
  }, [session]);

  // Escape cierra el menú de opciones
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setMenuId(null);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  async function handleSignOut() {
    setSignOutPending(true);
    signingOut.current = true;
    await supabase.auth.signOut();
    router.replace("/");
  }

  async function handleDelete(id: string) {
    if (!session) return;
    setMenuId(null);
    if (!confirm("¿Eliminar esta observación? No se puede deshacer.")) return;

    setDeletingId(id);
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/api/observations/${id}`,
      {
        method: "DELETE",
        headers: { Authorization: `Bearer ${session.access_token}` },
      },
    );
    setDeletingId(null);

    if (res.ok) {
      setObservations((prev) => prev?.filter((o) => o.id !== id) ?? null);
    }
  }

  if (authLoading || !session) return null;

  const email = session.user.email ?? "";
  const name = displayName ?? (email ? email.split("@")[0] : "Mi perfil");

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col bg-surface pb-24 lg:max-w-3xl lg:pb-10">
      {/* Cabecera: avatar con inicial, nombre, correo y botón Salir */}
      <header className="flex items-center gap-3.5 border-b border-hairline px-5 py-5">
        <span className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-full bg-ink font-display text-2xl font-bold text-surface">
          {name.charAt(0).toUpperCase()}
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <h1 className="truncate font-display text-2xl font-bold leading-7 text-ink">
            {name}
          </h1>
          <span className="truncate text-[13px] text-muted">{email}</span>
          {role === "moderator" && (
            <div className="mt-1 flex">
              <StatusTag tone="neutral">Moderador</StatusTag>
            </div>
          )}
        </div>
        <button
          onClick={handleSignOut}
          disabled={signOutPending}
          aria-busy={signOutPending}
          className="flex min-h-[44px] flex-shrink-0 items-center gap-1.5 rounded-[10px] border border-ink px-3 text-sm font-semibold text-ink disabled:opacity-70"
        >
          {signOutPending ? <Spinner size={16} /> : <LogoutIcon />}
          {signOutPending ? "Saliendo…" : "Salir"}
        </button>
      </header>

      <h2 className="px-5 pb-1 pt-4 font-display text-lg font-bold text-ink">
        Mis avistamientos
      </h2>

      {/* Capa invisible: un toque fuera del menú lo cierra */}
      {menuId && (
        <button
          aria-label="Cerrar menú"
          onClick={() => setMenuId(null)}
          className="fixed inset-0 z-10 cursor-default"
        />
      )}

      <main className="flex flex-1 flex-col">
        {observations === null && (
          <p className="flex items-center justify-center gap-2 py-10 text-sm text-faint">
            <Spinner /> Cargando…
          </p>
        )}
        {observations?.length === 0 && (
          <p className="py-10 text-center text-sm text-faint">
            Todavía no has publicado ninguna observación.
          </p>
        )}

        {observations?.map((obs) => {
          const kind = getKind(obs);
          const status = statusText(obs, kind);
          const tone =
            kind === "alert"
              ? "alert"
              : kind === "doubt"
                ? "doubt"
                : "verified";
          const speciesName = obs.species_common_name ?? "Sin identificar";

          return (
            <div
              key={obs.id}
              className={`relative flex items-center gap-1 border-b border-hairline py-3 pl-5 ${
                deletingId === obs.id ? "opacity-50" : ""
              }`}
            >
              <Link
                href={`/observaciones/${obs.id}`}
                className="flex min-w-0 flex-1 items-center gap-3.5"
              >
                <SightingSymbol kind={kind} />
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <span className="font-display text-base font-bold leading-5 text-ink">
                    {speciesName}
                  </span>
                  <span className="text-[13px] text-muted">
                    {obs.location_name ?? "Ubicación sin nombre"} ·{" "}
                    {timeAgo(obs.observed_at)}
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {status && <StatusTag tone={tone}>{status}</StatusTag>}
                    {obs.is_hidden && (
                      <StatusTag tone="neutral">
                        Oculta por un moderador
                      </StatusTag>
                    )}
                  </div>
                </div>
              </Link>

              {deletingId === obs.id ? (
                <span className="flex h-11 w-11 flex-shrink-0 items-center justify-center text-ink">
                  <Spinner />
                </span>
              ) : (
                <button
                  aria-label={`Opciones de ${speciesName}`}
                  aria-expanded={menuId === obs.id}
                  onClick={() => setMenuId(menuId === obs.id ? null : obs.id)}
                  className="flex h-11 w-11 flex-shrink-0 items-center justify-center text-ink"
                >
                  <MoreIcon />
                </button>
              )}

              {menuId === obs.id && (
                <div className="absolute right-3 top-12 z-20 w-40 rounded-xl border border-ink bg-surface py-1">
                  <Link
                    href={`/observaciones/${obs.id}/editar`}
                    className="flex min-h-[44px] items-center px-4 text-[15px] font-semibold text-ink"
                  >
                    Editar
                  </Link>
                  <button
                    onClick={() => handleDelete(obs.id)}
                    disabled={deletingId === obs.id}
                    className="flex min-h-[44px] w-full items-center px-4 text-[15px] font-semibold text-alert-text disabled:opacity-50"
                  >
                    {deletingId === obs.id ? "Eliminando…" : "Eliminar"}
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </main>
    </div>
  );
}

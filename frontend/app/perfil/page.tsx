"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/lib/auth-context";
import type { Observation } from "@/lib/api";
import { timeAgo } from "@/lib/format";

export default function PerfilPage() {
  const router = useRouter();
  const { session, loading: authLoading, openLoginModal } = useAuth();
  const [observations, setObservations] = useState<Observation[] | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !session) {
      router.replace("/");
      openLoginModal();
    }
  }, [authLoading, session, router, openLoginModal]);

  useEffect(() => {
    if (!session) return;
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/observations/mine`, {
      headers: { Authorization: `Bearer ${session.access_token}` },
    })
      .then((res) => (res.ok ? res.json() : []))
      .then(setObservations);
  }, [session]);

  async function handleDelete(id: string) {
    if (!session) return;
    if (!confirm("¿Eliminar esta observación? No se puede deshacer.")) return;

    setDeletingId(id);
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/observations/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${session.access_token}` },
    });
    setDeletingId(null);

    if (res.ok) {
      setObservations((prev) => prev?.filter((o) => o.id !== id) ?? null);
    }
  }

  if (authLoading || !session) return null;

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col bg-paper pb-20 lg:max-w-3xl lg:pb-10">
      <header className="flex flex-col gap-1 px-5 pb-4 pt-6 lg:px-0">
        <h1 className="font-serif-display text-2xl font-semibold text-ink">Mi perfil</h1>
        <span className="text-sm text-ink-muted">{session.user.email}</span>
      </header>

      <main className="flex flex-1 flex-col gap-3 px-5 lg:px-0">
        {observations === null && <p className="py-10 text-center text-sm text-ink-faint">Cargando…</p>}
        {observations?.length === 0 && (
          <p className="py-10 text-center text-sm text-ink-faint">Todavía no has publicado ninguna observación.</p>
        )}

        {observations?.map((obs) => (
          <div key={obs.id} className="flex gap-3.5 rounded-2xl border border-hairline bg-white p-3.5">
            <Link href={`/observaciones/${obs.id}`} className="flex min-w-0 flex-1 gap-3.5">
              {obs.media.length > 0 ? (
                <img src={obs.media[0].url} alt="" className="h-14 w-14 flex-shrink-0 rounded-full object-cover" />
              ) : (
                <div className="h-14 w-14 flex-shrink-0 rounded-full bg-accent-soft" />
              )}
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-serif-display text-[17px] font-semibold text-ink">
                    {obs.species_common_name ?? "Sin identificar"}
                  </span>
                  <span className="whitespace-nowrap text-[11px] text-ink-faint">{timeAgo(obs.observed_at)}</span>
                </div>
                <span className="text-xs text-ink-muted">{obs.location_name ?? "Ubicación sin nombre"}</span>
                {obs.is_hidden && (
                  <span className="mt-1 w-fit rounded-full bg-alert-soft px-2.5 py-0.5 text-[11px] font-semibold text-alert">
                    Oculta por un moderador
                  </span>
                )}
              </div>
            </Link>

            <div className="flex flex-shrink-0 flex-col justify-center gap-1.5">
              <Link
                href={`/observaciones/${obs.id}/editar`}
                className="rounded-lg border border-hairline px-2.5 py-1 text-center text-[11px] font-semibold text-ink-muted"
              >
                Editar
              </Link>
              <button
                onClick={() => handleDelete(obs.id)}
                disabled={deletingId === obs.id}
                className="rounded-lg border border-alert/30 px-2.5 py-1 text-[11px] font-semibold text-alert disabled:opacity-50"
              >
                {deletingId === obs.id ? "…" : "Eliminar"}
              </button>
            </div>
          </div>
        ))}
      </main>
    </div>
  );
}
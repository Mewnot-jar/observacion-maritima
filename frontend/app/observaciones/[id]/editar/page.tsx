"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { ObservationForm } from "@/components/ObservationForm";
import type { Observation } from "@/lib/api";
import Link from "next/link";
import { BackIcon } from "@/components/Icons";
import { FormPageSkeleton } from "@/components/FormPageSkeleton";

export default function EditarObservacionPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const { session, loading: authLoading, openLoginModal } = useAuth();
  const [observation, setObservation] = useState<Observation | null>(null);
  const [notFound, setNotFound] = useState(false);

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
      .then((res) => res.json())
      .then((all: Observation[]) => {
        const found = all.find((o) => o.id === params.id);
        if (found) setObservation(found);
        else setNotFound(true);
      });
  }, [session, params.id]);

  if (!authLoading && !session) return null; // ya se redirigió al inicio
  if (notFound)
    return (
      <div className="mx-auto flex max-w-md flex-col gap-3 p-5">
        <p className="text-[15px] text-ink">
          No encontramos esa observación, o no es tuya.
        </p>
        <Link
          href="/perfil"
          className="flex min-h-[44px] items-center text-[15px] font-semibold text-ink underline"
        >
          Volver a mi perfil
        </Link>
      </div>
    );
  // Mientras se revisa la sesión o llega la observación, se muestra el esqueleto
  if (authLoading || !observation) {
    return (
      <FormPageSkeleton
        title="Editar observación"
        backHref="/perfil"
        backLabel="Volver a mi perfil"
      />
    );
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col bg-surface lg:max-w-xl">
      {/* Barra superior: volver al perfil y título centrado */}
      <header className="flex min-h-[56px] items-center border-b border-hairline px-2 lg:border-0 lg:px-0">
        <Link
          href="/perfil"
          aria-label="Volver a mi perfil"
          className="flex h-11 w-11 flex-shrink-0 items-center justify-center text-ink"
        >
          <BackIcon />
        </Link>
        <h1 className="flex-1 text-center text-[15px] font-semibold text-ink">
          Editar observación
        </h1>
        <span className="w-11 flex-shrink-0" aria-hidden="true" />
      </header>

      <div className="px-5 pt-5 lg:px-0 lg:pb-10">
        <ObservationForm mode="edit" observation={observation} />
      </div>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { ObservationForm } from "@/components/ObservationForm";
import type { Observation } from "@/lib/api";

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

  if (authLoading || !session) return null;
  if (notFound) return <p className="p-6 text-sm text-ink-faint">No encontramos esa observación, o no es tuya.</p>;
  if (!observation) return null;

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col gap-5 bg-paper px-5 pb-24 pt-6 lg:max-w-xl lg:px-0 lg:pb-10">
      <h1 className="font-serif-display text-2xl font-semibold text-ink">Editar observación</h1>
      <ObservationForm mode="edit" observation={observation} />
    </div>
  );
}
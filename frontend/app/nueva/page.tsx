"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { ObservationForm } from "@/components/ObservationForm";

export default function NuevaObservacionPage() {
  const router = useRouter();
  const { session, loading: authLoading, openLoginModal } = useAuth();

  useEffect(() => {
    if (!authLoading && !session) {
      router.replace("/");
      openLoginModal();
    }
  }, [authLoading, session, router, openLoginModal]);

  if (authLoading || !session) return null;

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col gap-5 bg-paper px-5 pb-24 pt-6 lg:max-w-xl lg:px-0 lg:pb-10">
      <h1 className="font-serif-display text-2xl font-semibold text-ink">Nueva observación</h1>
      <ObservationForm mode="create" />
    </div>
  );
}
"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { FormPageSkeleton } from "@/components/FormPageSkeleton";
import { ObservationWizard } from "@/components/ObservationWizard";

export default function NuevaObservacionPage() {
  const router = useRouter();
  const { session, loading: authLoading, openLoginModal } = useAuth();

  useEffect(() => {
    if (!authLoading && !session) {
      router.replace("/");
      openLoginModal();
    }
  }, [authLoading, session, router, openLoginModal]);

  if (!authLoading && !session) return null; // ya se redirigió al inicio
  if (authLoading) {
    return (
      <FormPageSkeleton
        title="Nueva observación"
        backHref="/"
        backLabel="Volver al inicio"
      />
    );
  }

  return <ObservationWizard />;
}
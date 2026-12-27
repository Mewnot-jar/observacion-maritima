"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { BackIcon } from "@/components/Icons";
import { FormPageSkeleton } from "@/components/FormPageSkeleton";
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

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col bg-surface lg:max-w-xl">
      {/* Barra superior: volver y título centrado */}
      <header className="flex min-h-[56px] items-center border-b border-hairline px-2 lg:border-0 lg:px-0">
        <Link
          href="/"
          aria-label="Volver al inicio"
          className="flex h-11 w-11 flex-shrink-0 items-center justify-center text-ink"
        >
          <BackIcon />
        </Link>
        <h1 className="flex-1 text-center text-[15px] font-semibold text-ink">
          Nueva observación
        </h1>
        <span className="w-11 flex-shrink-0" aria-hidden="true" />
      </header>

      <div className="px-5 pt-5 lg:px-0 lg:pb-10">
        <ObservationForm mode="create" />
      </div>
    </div>
  );
}

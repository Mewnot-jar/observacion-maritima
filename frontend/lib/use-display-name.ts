"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/lib/auth-context";

const supabase = createClient();

// Devuelve el nombre a mostrar del usuario (columna display_name de "profiles"),
// o null si no hay sesión o aún no se carga.
export function useDisplayName() {
  const { session } = useAuth();
  const [displayName, setDisplayName] = useState<string | null>(null);

  useEffect(() => {
    if (!session) {
      Promise.resolve().then(() => setDisplayName(null));
      return;
    }

    supabase
      .from("profiles")
      .select("display_name")
      .eq("id", session.user.id)
      .single()
      .then(({ data }) => setDisplayName(data?.display_name ?? null));
  }, [session]);

  return displayName;
}
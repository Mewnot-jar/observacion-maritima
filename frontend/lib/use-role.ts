"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export type UserRole = "user" | "moderator";

export function useRole() {
  const [role, setRole] = useState<UserRole | null>(null);

  useEffect(() => {
    const supabase = createClient();
    let active = true; // evita actualizar el estado si el componente ya se cerró

    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) return;
      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", data.user.id)
        .single();
      if (active && profile) setRole(profile.role as UserRole);
    });

    return () => {
      active = false;
    };
  }, []);

  return role;
}
"use client";

import { useEffect, useRef, useState, type SubmitEvent } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { authErrorMessage } from "@/lib/auth-errors";
import { Spinner } from "@/components/Spinner";

const supabase = createClient();

// Clases comunes de los campos de texto (igual que en el modal de acceso)
const INPUT_CLASS =
  "h-12 rounded-[10px] border border-faint bg-white px-3.5 text-[15px] text-ink placeholder:text-faint";

// Clases de los botones grandes (52 px de alto)
const BUTTON_CLASS =
  "flex h-[52px] items-center justify-center gap-2 rounded-xl bg-ink text-base font-semibold text-surface disabled:opacity-70";

// revisando: se comprueba el enlace · listo: se puede elegir la contraseña
// invalido: el enlace venció o no sirve · hecho: la contraseña ya cambió
type Estado = "revisando" | "listo" | "invalido" | "hecho";

export default function RestablecerPage() {
  const [estado, setEstado] = useState<Estado>("revisando");
  const [password, setPassword] = useState("");
  const [repetir, setRepetir] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const started = useRef(false);

  useEffect(() => {
    // En desarrollo React ejecuta el efecto dos veces y el token solo se puede usar una
    if (started.current) return;
    started.current = true;

    const params = new URLSearchParams(window.location.search);
    const tokenHash = params.get("token_hash");

    // Enlace del correo: trae el token y funciona aunque se abra en otro aparato
    if (tokenHash && params.get("type") === "recovery") {
      window.history.replaceState(null, "", "/restablecer"); // saca el token de la barra
      supabase.auth
        .verifyOtp({ token_hash: tokenHash, type: "recovery" })
        .then(({ error }) => setEstado(error ? "invalido" : "listo"));
      return;
    }

    // Otros enlaces (?code= o #access_token): el cliente ya los procesó al iniciar
    supabase.auth
      .getSession()
      .then(({ data }) => setEstado(data.session ? "listo" : "invalido"));
  }, []);

  async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    if (password !== repetir) {
      setError("Las contraseñas no coinciden.");
      return;
    }

    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password });
    setLoading(false);

    if (error) {
      setError(authErrorMessage(error));
      return;
    }
    setEstado("hecho");
  }

  const titulo =
    estado === "listo"
      ? "Elige una contraseña nueva"
      : estado === "invalido"
        ? "Enlace no válido"
        : estado === "hecho"
          ? "Contraseña actualizada"
          : "Restablecer contraseña";

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col gap-5 bg-surface px-5 pb-24 pt-10 lg:max-w-xl lg:px-0 lg:pb-10">
      <h1 className="font-display text-2xl font-bold leading-7 tracking-tight text-ink">
        {titulo}
      </h1>

      {estado === "revisando" && (
        <p role="status" className="flex items-center gap-2 text-sm text-muted">
          <Spinner />
          Comprobando el enlace…
        </p>
      )}

      {estado === "invalido" && (
        <>
          <p role="alert" className="text-[15px] leading-6 text-ink">
            Este enlace no es válido o ya venció. Vuelve al inicio, abre
            «Iniciar sesión» y pulsa «¿Olvidaste tu contraseña?» para pedir uno
            nuevo.
          </p>
          <Link href="/" className={BUTTON_CLASS}>
            Ir al inicio
          </Link>
        </>
      )}

      {estado === "listo" && (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-semibold text-ink">
              Contraseña nueva
            </span>
            <input
              type="password"
              required
              minLength={6}
              autoComplete="new-password"
              placeholder="Mínimo 6 caracteres"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={INPUT_CLASS}
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-semibold text-ink">
              Repite la contraseña
            </span>
            <input
              type="password"
              required
              minLength={6}
              autoComplete="new-password"
              value={repetir}
              onChange={(e) => setRepetir(e.target.value)}
              className={INPUT_CLASS}
            />
          </label>

          {error && (
            <p role="alert" className="text-sm font-semibold text-alert-text">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            aria-busy={loading}
            className={BUTTON_CLASS}
          >
            {loading ? (
              <>
                <Spinner />
                Guardando…
              </>
            ) : (
              "Guardar contraseña"
            )}
          </button>
        </form>
      )}

      {estado === "hecho" && (
        <>
          <p role="status" className="text-[15px] leading-6 text-ink">
            Tu contraseña se actualizó y ya tienes la sesión iniciada.
          </p>
          <Link href="/" className={BUTTON_CLASS}>
            Ir al inicio
          </Link>
        </>
      )}
    </div>
  );
}
"use client";
import { useEffect, useState, type SubmitEvent } from "react";
import { createClient } from "@/lib/supabase/client";
import { Spinner } from "@/components/Spinner";
import type { AuthError } from "@supabase/supabase-js";
// Clases comunes de los campos de texto (48 px de alto, borde bien visible)
const INPUT_CLASS =
  "h-12 rounded-[10px] border border-faint bg-white px-3.5 text-[15px] text-ink placeholder:text-faint";

// Clases de cada pestaña: la activa lleva subrayado naranja
function tabClass(active: boolean) {
  return `-mb-px min-h-[44px] border-b-[3px] text-[15px] ${
    active
      ? "border-alert font-semibold text-ink"
      : "border-transparent font-medium text-muted"
  }`;
}

export function LoginModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const supabase = createClient();

  const [mode, setMode] = useState<"login" | "signup">("login");
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  // Correo al que se envió la confirmación (null = aún no se envió)
  const [sentTo, setSentTo] = useState<string | null>(null);
  // Escape cierra el modal
  useEffect(() => {
    if (!open) return;
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, onClose]);

  if (!open) return null;

  // Cambia de pestaña y borra el error anterior
  function switchMode(next: "login" | "signup") {
    setMode(next);
    setError(null);
  }

  async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const { data, error } =
      mode === "login"
        ? await supabase.auth.signInWithPassword({ email, password })
        : await supabase.auth.signUp({
            email,
            password,
            options: { data: { display_name: displayName || undefined } },
          });

    setLoading(false);
    if (error) {
      setError(authErrorMessage(error));
      return;
    }
    // Con "Confirm email" activo, signUp responde sin sesión: falta confirmar el correo
    if (mode === "signup" && !data.session) setSentTo(email);
  }

  return (
    // Fondo oscurecido: un toque fuera de la ventana la cierra
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 p-5"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="login-title"
        className="flex w-full max-w-sm flex-col gap-4 rounded-2xl border border-ink bg-surface px-5 pb-6 pt-2"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Botón de cierre arriba a la derecha (44 px de zona táctil) */}
        <div className="-mr-3 flex justify-end">
          <button
            onClick={onClose}
            aria-label="Cerrar"
            className="flex h-11 w-11 items-center justify-center text-ink"
          >
            <CloseIcon />
          </button>
        </div>

        <div className="-mt-5 flex flex-col gap-1">
          <h1
            id="login-title"
            className="font-display text-2xl font-bold leading-7 tracking-tight text-ink"
          >
            {sentTo
              ? "Revisa tu correo"
              : mode === "login"
                ? "Inicia sesión"
                : "Crea tu cuenta"}
          </h1>
          <p className="text-sm leading-5 text-muted">
            Para reportar un avistamiento necesitas una cuenta.
          </p>
        </div>
        {sentTo ? (
          <div className="flex flex-col gap-4">
            <p role="status" className="text-[15px] leading-6 text-ink">
              Te enviamos un correo a <strong>{sentTo}</strong> para confirmar
              tu cuenta. Abre el enlace que trae y luego inicia sesión.
            </p>
            <p className="text-sm leading-5 text-muted">
              Si no lo ves, revisa la carpeta de spam.
            </p>
            <button
              type="button"
              onClick={() => {
                setSentTo(null);
                setPassword("");
                switchMode("login");
              }}
              className="flex h-[52px] items-center justify-center rounded-xl bg-ink text-base font-semibold text-surface"
            >
              Ir a iniciar sesión
            </button>
          </div>
        ) : (
          <>
            {/* Pestañas */}
            <div role="tablist" className="flex gap-6 border-b border-hairline">
              <button
                type="button"
                role="tab"
                aria-selected={mode === "login"}
                onClick={() => switchMode("login")}
                className={tabClass(mode === "login")}
              >
                Iniciar sesión
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === "signup"}
                onClick={() => switchMode("signup")}
                className={tabClass(mode === "signup")}
              >
                Crear cuenta
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              {mode === "signup" && (
                <label className="flex flex-col gap-1.5">
                  <span className="text-sm font-semibold text-ink">
                    Nombre para mostrar
                  </span>
                  <input
                    type="text"
                    placeholder="Cómo te verán otras personas"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className={INPUT_CLASS}
                  />
                </label>
              )}

              <label className="flex flex-col gap-1.5">
                <span className="text-sm font-semibold text-ink">
                  Correo electrónico
                </span>
                <input
                  type="email"
                  required
                  placeholder="nombre@correo.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={INPUT_CLASS}
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-sm font-semibold text-ink">
                  Contraseña
                </span>
                <input
                  type="password"
                  required
                  minLength={6}
                  placeholder="Mínimo 6 caracteres"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={INPUT_CLASS}
                />
              </label>

              {/* Mensaje de error de Supabase, en el texto de alerta (buen contraste) */}
              {error && (
                <p
                  role="alert"
                  className="text-sm font-semibold text-alert-text"
                >
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                aria-busy={loading}
                className="flex h-[52px] items-center justify-center gap-2 rounded-xl bg-ink text-base font-semibold text-surface disabled:opacity-70"
              >
                {loading ? (
                  <>
                    <Spinner />
                    {mode === "login" ? "Iniciando sesión…" : "Creando cuenta…"}
                  </>
                ) : mode === "login" ? (
                  "Iniciar sesión"
                ) : (
                  "Crear cuenta"
                )}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}

// Traduce los errores de Supabase Auth a mensajes en español que dicen qué hacer.
// Se guía por el código del error, que no cambia aunque Supabase reformule el texto.
function authErrorMessage(error: AuthError): string {
  switch (error.code) {
    case "invalid_credentials":
      return "Correo o contraseña incorrectos.";
    case "user_already_exists":
    case "email_exists":
      return "Ya existe una cuenta con ese correo. Prueba iniciando sesión.";
    case "weak_password":
      return "La contraseña es muy débil. Usa al menos 6 caracteres y evita las más comunes.";
    case "email_not_confirmed":
      return "Debes confirmar tu correo antes de iniciar sesión. Revisa tu bandeja de entrada.";
    case "over_email_send_rate_limit":
      return "Se enviaron demasiados correos. Espera un momento y vuelve a intentar.";
    case "over_request_rate_limit":
      return "Demasiados intentos. Espera unos minutos y vuelve a intentar.";
    case "email_address_invalid":
      return "Ese correo no es válido. Revisa que esté bien escrito.";
    case "validation_failed":
      return "Revisa los datos ingresados.";
    case "signup_disabled":
      return "Por ahora no se pueden crear cuentas nuevas.";
    default:
      // El navegador no llegó al servidor: sin internet o servidor caído
      if (error.status === 0 || error.name === "AuthRetryableFetchError") {
        return "No se pudo conectar con el servidor. Revisa tu internet e intenta de nuevo.";
      }
      return "No se pudo completar la acción. Intenta de nuevo.";
  }
}

function CloseIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

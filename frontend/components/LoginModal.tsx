"use client";
import Image from "next/image";
import { useEffect, useState, type SubmitEvent } from "react";
import { createClient } from "@/lib/supabase/client";
import { Spinner } from "@/components/Spinner";
import { authErrorMessage } from "@/lib/auth-errors";
// Clases comunes de los campos de texto (48 px de alto, borde bien visible)
const INPUT_CLASS =
  "h-12 rounded-[10px] border border-faint bg-white px-3.5 text-[15px] text-ink placeholder:text-faint";

// Clases de cada pestaña: la activa lleva subrayado naranja
function tabClass(active: boolean) {
  return `-mb-px min-h-[44px] border-b-[3px] text-[15px] ${
    active
      ? "border-accent font-semibold text-ink"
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

  const [mode, setMode] = useState<"login" | "signup" | "recover">("login");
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
  function switchMode(next: "login" | "signup" | "recover") {
    setMode(next);
    setError(null);
  }

  async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    // Recuperar contraseña: se envía el enlace al correo y se muestra el aviso
    if (mode === "recover") {
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(
        email,
        { redirectTo: `${window.location.origin}/restablecer` },
      );
      setLoading(false);
      if (resetError) {
        setError(authErrorMessage(resetError));
        return;
      }
      setSentTo(email);
      return;
    }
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
        className="flex max-h-full w-full max-w-sm flex-col gap-4 overflow-y-auto rounded-2xl border border-ink bg-surface px-5 pb-6 pt-2"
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

        <div className="-mt-5 flex flex-col items-center gap-1 text-center">
          {/* Logo con el nombre; alt "Ike-Mar" porque el nombre solo aparece dibujado */}
          <Image
            src="/logo-ikemar.png"
            alt="Ike-Mar"
            width={96}
            height={116}
            quality={100}
            className="mb-3"
          />
          <h1
            id="login-title"
            className="font-display text-2xl font-bold leading-7 tracking-tight text-ink"
          >
            {sentTo
              ? "Revisa tu correo"
              : mode === "login"
                ? "Inicia sesión"
                : mode === "signup"
                  ? "Crea tu cuenta"
                  : "Recupera tu contraseña"}
          </h1>
          <p className="text-sm leading-5 text-muted">
            {mode === "recover" && !sentTo
              ? "Te enviaremos un enlace para elegir una contraseña nueva."
              : "Para reportar un avistamiento necesitas una cuenta."}
          </p>
        </div>
        {sentTo ? (
          <div className="flex flex-col gap-4">
            <p role="status" className="text-[15px] leading-6 text-ink">
              {mode === "recover" ? (
                <>
                  Si <strong>{sentTo}</strong> tiene una cuenta, te enviamos un
                  correo con el enlace para elegir una contraseña nueva.
                </>
              ) : (
                <>
                  Te enviamos un correo a <strong>{sentTo}</strong> para
                  confirmar tu cuenta. Abre el enlace que trae y luego inicia
                  sesión.
                </>
              )}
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
            <div
              role="tablist"
              className={`flex gap-6 border-b border-hairline ${
                mode === "recover" ? "hidden" : ""
              }`}
            >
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

              {mode !== "recover" && (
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
              )}

              {/* Mensaje de error de Supabase, en el texto de alerta (buen contraste) */}
              {error && (
                <p
                  role="alert"
                  className="text-sm font-semibold text-alert-text"
                >
                  {error}
                </p>
              )}
              {mode === "login" && (
                <button
                  type="button"
                  onClick={() => switchMode("recover")}
                  className="min-h-[44px] self-start text-sm font-semibold text-ink underline underline-offset-4"
                >
                  ¿Olvidaste tu contraseña?
                </button>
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
                    {mode === "login"
                      ? "Iniciando sesión…"
                      : mode === "signup"
                        ? "Creando cuenta…"
                        : "Enviando enlace…"}
                  </>
                ) : mode === "login" ? (
                  "Iniciar sesión"
                ) : mode === "signup" ? (
                  "Crear cuenta"
                ) : (
                  "Enviar enlace"
                )}
              </button>
              {mode === "recover" && (
                <button
                  type="button"
                  onClick={() => switchMode("login")}
                  className="min-h-[44px] text-sm font-semibold text-ink underline underline-offset-4"
                >
                  Volver a iniciar sesión
                </button>
              )}
            </form>
          </>
        )}
      </div>
    </div>
  );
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

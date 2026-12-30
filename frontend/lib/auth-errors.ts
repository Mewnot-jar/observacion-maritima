import type { AuthError } from "@supabase/supabase-js";

// Traduce los errores de Supabase Auth a mensajes en español que dicen qué hacer.
// Se guía por el código del error, que no cambia aunque Supabase reformule el texto.
export function authErrorMessage(error: AuthError): string {
  switch (error.code) {
    case "invalid_credentials":
      return "Correo o contraseña incorrectos.";
    case "user_already_exists":
    case "email_exists":
      return "Ya existe una cuenta con ese correo. Prueba iniciando sesión.";
    case "weak_password":
      return "La contraseña es muy débil. Usa al menos 6 caracteres y evita las más comunes.";
    case "same_password":
      return "La nueva contraseña debe ser distinta a la actual.";
    case "otp_expired":
      return "El enlace venció o ya se usó. Pide uno nuevo.";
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
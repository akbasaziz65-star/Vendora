import type { AuthError as ServiceError } from "@supabase/supabase-js";
import type { AuthError, AuthResult, FieldErrors, SignUpInput } from "./auth";

/* Checks and answers around the account service, shared by the web site
   (authActions.ts) and the phone app (mobile/src/data). No next/* here. */

/** What a person reads for each code. */
export const authMessages: Record<AuthError["code"], string> = {
  not_connected: "Hesap hizmeti henüz bağlı değil. Bilgilerin gönderilmedi.",
  // Never says which of the two is wrong, nor whether the account exists.
  invalid_credentials: "E-posta veya şifre yanlış. Kontrol edip yeniden dene.",
  email_not_confirmed:
    "E-posta adresin henüz doğrulanmadı. Gelen kutunu ve spam klasörünü kontrol et veya yeni bir bağlantı iste.",
  email_delivery_restricted:
    "E-posta hizmeti bu adrese gönderime izin vermiyor. Site yöneticisinin gönderim ayarlarını kontrol etmesi gerekiyor.",
  email_rate_limited:
    "E-posta gönderim sınırına ulaşıldı. Gelen kutunu ve spam klasörünü kontrol et. E-posta yoksa daha sonra tekrar dene.",
  session_expired: "Bağlantının süresi doldu. Giriş sayfasından yeni bir bağlantı iste.",
  network_error: "Bağlantı kurulamadı. İnternetini kontrol edip yeniden dene.",
  rate_limited: "Çok fazla deneme yapıldı. Biraz bekleyip yeniden dene.",
  server_error: "İşlem şu anda tamamlanamadı. Biraz sonra yeniden dene.",
  // Only when the service names no field; otherwise the fields say it.
  validation_error: "Bilgiler kabul edilmedi. Alanları kontrol edip yeniden dene.",
};

/** Also the answer without a `siteUrl`, because the link in the e-mail would open nowhere. */
export const notConnected: AuthResult = { ok: false, error: { code: "not_connected" } };

export const text = (value: unknown) => (typeof value === "string" ? value : "");
export const invalid = (fieldErrors: FieldErrors): AuthResult => ({
  ok: false,
  error: { code: "validation_error", fieldErrors },
});

export function emailOf(value: unknown) {
  const email = text(value).trim();
  return email.length <= 254 && /^[^\s@]+@[^\s@]+$/.test(email) ? email : undefined;
}
export const badEmail = invalid({ email: "Geçerli bir e-posta adresi yaz." });

export function passwordError(password: string) {
  if ([...password].length < 8) return "Şifren en az 8 karakter olmalı.";
  // The service hashes 72 bytes and refuses more. "ş" or "ğ" count as two.
  if (new TextEncoder().encode(password).length > 72) return "Şifren çok uzun. Daha kısa bir şifre yaz.";
  return undefined;
}

export function failure(error: ServiceError): AuthResult {
  switch (error.code) {
    case "invalid_credentials":
      return { ok: false, error: { code: "invalid_credentials" } };
    case "email_not_confirmed":
      return { ok: false, error: { code: "email_not_confirmed" } };
    case "weak_password":
      return invalid({ password: "Bu şifre kolay tahmin edilebilir. Daha güçlü bir şifre yaz." });
    case "same_password":
      return invalid({ password: "Bu şifre eskisiyle aynı. Farklı bir şifre yaz." });
    case "email_address_invalid":
      return badEmail;
    case "session_not_found":
    case "session_expired":
    case "reauthentication_needed":
      return { ok: false, error: { code: "session_expired" } };
  }
  if (error.name === "AuthSessionMissingError")
    return { ok: false, error: { code: "session_expired" } };
  if (error.status === 429) return { ok: false, error: { code: "rate_limited" } };
  return { ok: false, error: { code: "server_error" } };
}

/** For the e-mail that confirms a new account. */
export function confirmationFailure(error: ServiceError): AuthResult {
  if (error.code === "email_address_not_authorized") return { ok: false, error: { code: "email_delivery_restricted" } };
  if (error.code === "over_email_send_rate_limit") return { ok: false, error: { code: "email_rate_limited" } };
  return failure(error);
}

/**
 * The service lets one address ask again after a minute, but only counts for
 * addresses with an account. The first e-mail is on its way, so nothing is
 * wrong, and an error would tell that the account exists.
 */
export const askedTwice = ({ code, message }: ServiceError) =>
  code === "over_email_send_rate_limit" && /after \d+ seconds?/.test(message);

/** Answers that would tell that an address has no account. For the person the code was sent. */
export const revealsAccount = ({ code }: ServiceError) =>
  ["otp_disabled", "signup_disabled", "user_not_found"].includes(code ?? "");

/** The code from the e-mail. Copied ones may bring a blank with them. */
export function otpOf(value: unknown) {
  const token = text(value).replace(/\s/g, "");
  return /^\d{6,10}$/.test(token) ? token : undefined;
}
export const badCode = invalid({ code: "E-postandaki kodu rakamlarla yaz." });
export const codeFailure = (error: ServiceError) =>
  error.code === "otp_expired" ? invalid({ code: "Kod yanlış veya süresi dolmuş. Yeni bir kod iste." }) : failure(error);

/** `values` only when nothing is wrong. The keys of `errors` follow the form. */
export function checkedSignUp(input: SignUpInput) {
  const fullName = text(input?.fullName).trim();
  const storeName = text(input?.storeName).trim();
  const email = emailOf(input?.email);
  const password = text(input?.password);

  const nameError = (value: string, empty: string) =>
    !value ? empty : value.length > 120 ? "En fazla 120 karakter yaz." : undefined;
  const errors: FieldErrors = {
    fullName: nameError(fullName, "Adını ve soyadını yaz."),
    storeName: nameError(storeName, "Mağaza adını yaz."),
    email: email ? undefined : "Geçerli bir e-posta adresi yaz.",
    password: passwordError(password),
  };
  if (!email || Object.values(errors).some(Boolean)) return { errors };
  return { errors, values: { fullName, storeName, email, password } };
}

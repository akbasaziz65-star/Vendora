"use server";

import type { AuthError as ServiceError } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type {
  AuthResult,
  FieldErrors,
  OneTimeCodeInput,
  OneTimeCodeSignInInput,
  PasswordResetInput,
  SignInInput,
  SignUpInput,
} from "./auth";
import { signedInCookie } from "./signedInCookie";
import { siteUrl } from "./supabase/config";
import { cookieOptions, rememberCookie } from "./supabase/cookies";
import { createClient } from "./supabase/server";

/* Every export can be called by anybody with any value: nothing that arrives
   here has been checked, whatever the types say. Values are never logged. */

/** Also the answer without a `siteUrl`, because the link in the e-mail would open nowhere. */
const notConnected: AuthResult = { ok: false, error: { code: "not_connected" } };

const text = (value: unknown) => (typeof value === "string" ? value : "");
const invalid = (fieldErrors: FieldErrors): AuthResult => ({
  ok: false,
  error: { code: "validation_error", fieldErrors },
});

function emailOf(value: unknown) {
  const email = text(value).trim();
  return email.length <= 254 && /^[^\s@]+@[^\s@]+$/.test(email) ? email : undefined;
}
const badEmail = invalid({ email: "Geçerli bir e-posta adresi yaz." });

function passwordError(password: string) {
  if ([...password].length < 8) return "Şifren en az 8 karakter olmalı.";
  // The service hashes 72 bytes and refuses more. "ş" or "ğ" count as two.
  if (new TextEncoder().encode(password).length > 72) return "Şifren çok uzun. Daha kısa bir şifre yaz.";
  return undefined;
}

function failure(error: ServiceError): AuthResult {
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

/** Keep provider messages and account details out of responses and logs. */
function confirmationFailure(action: "signup" | "resend", error: ServiceError): AuthResult {
  if (error.code === "email_address_not_authorized") {
    console.warn("auth", action, "email_address_not_authorized");
    return { ok: false, error: { code: "email_delivery_restricted" } };
  }
  if (error.code === "over_email_send_rate_limit") {
    console.warn("auth", action, "over_email_send_rate_limit");
    return { ok: false, error: { code: "email_rate_limited" } };
  }
  if (error.status && error.status >= 500) console.warn("auth", action, "provider_error", error.status);
  return failure(error);
}

/**
 * The service lets one address ask again after a minute, but only counts for
 * addresses with an account. The first e-mail is on its way, so nothing is
 * wrong, and an error would tell that the account exists.
 */
const askedTwice = ({ code, message }: ServiceError) =>
  code === "over_email_send_rate_limit" && /after \d+ seconds?/.test(message);

async function chooseSession(remember: unknown) {
  const store = await cookies();
  if (remember === true)
    store.set(rememberCookie, "1", { ...cookieOptions, maxAge: 400 * 24 * 60 * 60 });
  else store.delete(rememberCookie);
}

export async function signIn(input: SignInInput): Promise<AuthResult> {
  const email = emailOf(input?.email);
  const password = text(input?.password);
  if (!email) return badEmail;
  if (!password) return invalid({ password: "Şifreni yaz." });

  await chooseSession(input.remember);
  const supabase = await createClient();
  if (!supabase) return notConnected;
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  return error ? failure(error) : { ok: true, signedIn: true };
}

export async function signUp(input: SignUpInput): Promise<AuthResult> {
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
  if (!email || Object.values(errors).some(Boolean)) return invalid(errors);

  await chooseSession(false);
  const supabase = await createClient();
  if (!supabase || !siteUrl) return notConnected;
  // For an address that already has an account the service answers the same.
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${siteUrl}/auth/confirm`,
      data: { full_name: fullName, store_name: storeName },
    },
  });
  return error ? confirmationFailure("signup", error) : { ok: true, signedIn: data.session !== null };
}

/** Request a new confirmation for a pending signup without resubmitting credentials. */
export async function resendConfirmation(input: { email: string }): Promise<AuthResult> {
  const email = emailOf(input?.email);
  if (!email) return badEmail;
  const supabase = await createClient();
  if (!supabase || !siteUrl) return notConnected;
  const { error } = await supabase.auth.resend({
    type: "signup",
    email,
    options: { emailRedirectTo: `${siteUrl}/auth/confirm` },
  });
  // Do not disclose whether this address exists or was already confirmed.
  if (!error || askedTwice(error) || ["user_not_found", "email_exists", "user_already_exists"].includes(error.code ?? "")) {
    return { ok: true };
  }
  return confirmationFailure("resend", error);
}

export async function requestPasswordReset(input: PasswordResetInput): Promise<AuthResult> {
  const email = emailOf(input?.email);
  if (!email) return badEmail;
  const supabase = await createClient();
  if (!supabase || !siteUrl) return notConnected;
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${siteUrl}/auth/confirm?next=yeni-sifre`,
  });
  return error && !askedTwice(error) ? failure(error) : { ok: true };
}

export async function requestOneTimeCode(input: OneTimeCodeInput): Promise<AuthResult> {
  const email = emailOf(input?.email);
  if (!email) return badEmail;
  const supabase = await createClient();
  if (!supabase || !siteUrl) return notConnected;
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: { shouldCreateUser: false, emailRedirectTo: `${siteUrl}/auth/confirm` },
  });
  // An address without an account must not be told apart from one with it.
  if (error && !askedTwice(error) && !["otp_disabled", "signup_disabled", "user_not_found"].includes(error.code ?? ""))
    return failure(error);
  return { ok: true };
}

export async function signInWithCode(input: OneTimeCodeSignInInput): Promise<AuthResult> {
  const email = emailOf(input?.email);
  const token = text(input?.code).replace(/\s/g, "");
  if (!email) return badEmail;
  if (!/^\d{6,10}$/.test(token)) return invalid({ code: "E-postandaki kodu rakamlarla yaz." });

  await chooseSession(input.remember);
  const supabase = await createClient();
  if (!supabase) return notConnected;
  const { error } = await supabase.auth.verifyOtp({ email, token, type: "email" });
  if (error?.code === "otp_expired")
    return invalid({ code: "Kod yanlış veya süresi dolmuş. Yeni bir kod iste." });
  return error ? failure(error) : { ok: true, signedIn: true };
}

/** For somebody who came through the link of a reset e-mail. */
export async function updatePassword(input: { password: string }): Promise<AuthResult> {
  const password = text(input?.password);
  const problem = passwordError(password);
  if (problem) return invalid({ password: problem });
  const supabase = await createClient();
  if (!supabase) return notConnected;
  const { error } = await supabase.auth.updateUser({ password });
  if (error) return failure(error);
  // Whoever knew the old password is out on every other device.
  await supabase.auth.signOut({ scope: "others" });
  return { ok: true, signedIn: true };
}

export async function signOut() {
  const supabase = await createClient();
  await supabase?.auth.signOut({ scope: "local" });
  const store = await cookies();
  store.delete(rememberCookie);
  store.delete(signedInCookie);
  redirect("/giris");
}

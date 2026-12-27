"use server";

import type { AuthError as ServiceError } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type {
  AuthResult,
  OneTimeCodeInput,
  OneTimeCodeSignInInput,
  PasswordResetInput,
  SignInInput,
  SignUpInput,
} from "./auth";
import {
  askedTwice, badCode, badEmail, checkedSignUp, codeFailure, confirmationFailure, emailOf, failure, invalid, notConnected, otpOf, passwordError,
  revealsAccount, text,
} from "./authRules";
import { signedInCookie } from "./signedInCookie";
import { siteUrl } from "./supabase/config";
import { cookieOptions, rememberCookie } from "./supabase/cookies";
import { createClient } from "./supabase/server";

/* Every export can be called by anybody with any value: nothing that arrives
   here has been checked, whatever the types say. Values are never logged. */

/** Only codes reach the log: no provider messages and no account details. */
function loggedFailure(action: "signup" | "resend", error: ServiceError): AuthResult {
  const result = confirmationFailure(error);
  if (!result.ok && ["email_delivery_restricted", "email_rate_limited"].includes(result.error.code)) {
    console.warn("auth", action, error.code);
  } else if (error.status && error.status >= 500) console.warn("auth", action, "provider_error", error.status);
  return result;
}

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
  const { values, errors } = checkedSignUp(input);
  if (!values) return invalid(errors);

  await chooseSession(false);
  const supabase = await createClient();
  if (!supabase || !siteUrl) return notConnected;
  // For an address that already has an account the service answers the same.
  const { data, error } = await supabase.auth.signUp({
    email: values.email,
    password: values.password,
    options: {
      emailRedirectTo: `${siteUrl}/auth/confirm`,
      data: { full_name: values.fullName, store_name: values.storeName },
    },
  });
  return error ? loggedFailure("signup", error) : { ok: true, signedIn: data.session !== null };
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
  return loggedFailure("resend", error);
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
  return error && !askedTwice(error) && !revealsAccount(error) ? failure(error) : { ok: true };
}

export async function signInWithCode(input: OneTimeCodeSignInInput): Promise<AuthResult> {
  const email = emailOf(input?.email);
  const token = otpOf(input?.code);
  if (!email) return badEmail;
  if (!token) return badCode;

  await chooseSession(input.remember);
  const supabase = await createClient();
  if (!supabase) return notConnected;
  const { error } = await supabase.auth.verifyOtp({ email, token, type: "email" });
  return error ? codeFailure(error) : { ok: true, signedIn: true };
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

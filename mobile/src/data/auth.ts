import { isAuthRetryableFetchError, type AuthError as ServiceError } from "@supabase/supabase-js";
import type { AuthResult } from "@/lib/auth";
import {
  askedTwice, authMessages, badCode, badEmail, checkedSignUp, codeFailure, confirmationFailure, emailOf, failure, invalid, notConnected, otpOf,
  revealsAccount,
} from "@/lib/authRules";
import type { AuthApi, AuthOutcome } from "./contract";
import { client, closeSession, hasStoredSession, onSessionChange, remember, siteUrl } from "./session";

/* The account, with the rules of lib/authActions.ts. Values are never logged. */

const fields = ["fullName", "storeName", "email", "password", "code"] as const;

const messages = {
  ...authMessages,
  // Only the site can send the link again.
  email_not_confirmed:
    "E-posta adresin henüz doğrulanmadı. Gelen kutunu ve spam klasörünü kontrol et. Yeni bağlantıyı web sitesinin giriş sayfasından isteyebilirsin.",
};

/** One message to show; the first field in the order of the form. */
function outcomeOf(result: AuthResult): AuthOutcome {
  if (result.ok) return { ok: true, signedIn: result.signedIn === true };
  const { error } = result;
  if (error.code === "validation_error") {
    for (const field of fields) {
      const message = error.fieldErrors[field];
      if (message) return { ok: false, message, field };
    }
  }
  return { ok: false, message: messages[error.code] };
}

/** The request never got an answer. Says nothing about the address or the password. */
const isOffline = (error: ServiceError) => isAuthRetryableFetchError(error) && !error.status;
const networkError: AuthResult = { ok: false, error: { code: "network_error" } };

type Reply = { error: ServiceError | null };
/** Runs one request. `read` turns an error of the service into a result. */
async function send<Data extends Reply>(
  request: () => Promise<Data>,
  done: (reply: Data) => AuthResult,
  read: (error: ServiceError) => AuthResult = failure,
): Promise<AuthOutcome> {
  try {
    const reply = await request();
    if (!reply.error) return outcomeOf(done(reply));
    return outcomeOf(isOffline(reply.error) ? networkError : read(reply.error));
  } catch {
    return outcomeOf({ ok: false, error: { code: navigator.onLine ? "server_error" : "network_error" } });
  }
}
const signedIn = (): AuthResult => ({ ok: true, signedIn: true });
const sent = (): AuthResult => ({ ok: true });

export const auth: AuthApi = {
  // Only a look into the store: when the session turns out to have ended, onChange tells.
  hasSession: async () => Boolean(client) && hasStoredSession(),
  onChange: onSessionChange,

  async signIn(input) {
    const email = emailOf(input.email);
    if (!email) return outcomeOf(badEmail);
    if (!input.password) return outcomeOf(invalid({ password: "Şifreni yaz." }));
    if (!client) return outcomeOf(notConnected);
    const { auth } = client;
    remember(input.remember);
    return send(() => auth.signInWithPassword({ email, password: input.password }), signedIn);
  },

  async signUp(input) {
    const { values, errors } = checkedSignUp(input);
    if (!values) return outcomeOf(invalid(errors));
    if (!client || !siteUrl) return outcomeOf(notConnected);
    const { auth } = client;
    const { email, password, fullName, storeName } = values;
    remember(false);
    // For an address that already has an account the service answers the same.
    return send(
      () => auth.signUp({
        email,
        password,
        options: { emailRedirectTo: `${siteUrl}/auth/confirm`, data: { full_name: fullName, store_name: storeName } },
      }),
      ({ data }) => ({ ok: true, signedIn: data.session !== null }),
      confirmationFailure,
    );
  },

  async sendCode(address) {
    const email = emailOf(address);
    if (!email) return outcomeOf(badEmail);
    if (!client || !siteUrl) return outcomeOf(notConnected);
    const { auth } = client;
    return send(
      () => auth.signInWithOtp({ email, options: { shouldCreateUser: false, emailRedirectTo: `${siteUrl}/auth/confirm` } }),
      sent,
      (error) => (askedTwice(error) || revealsAccount(error) ? sent() : failure(error)),
    );
  },

  async signInWithCode(input) {
    const email = emailOf(input.email);
    const token = otpOf(input.code);
    if (!email) return outcomeOf(badEmail);
    if (!token) return outcomeOf(badCode);
    if (!client) return outcomeOf(notConnected);
    const { auth } = client;
    remember(input.remember);
    return send(() => auth.verifyOtp({ email, token, type: "email" }), signedIn, codeFailure);
  },

  async sendPasswordReset(address) {
    const email = emailOf(address);
    if (!email) return outcomeOf(badEmail);
    if (!client || !siteUrl) return outcomeOf(notConnected);
    const { auth } = client;
    return send(
      () => auth.resetPasswordForEmail(email, { redirectTo: `${siteUrl}/auth/confirm?next=yeni-sifre` }),
      sent,
      (error) => (askedTwice(error) ? sent() : failure(error)),
    );
  },

  signOut: closeSession,
};
